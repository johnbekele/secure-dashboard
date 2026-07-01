const BedWard = require('../models/BedWard');
const PatientRecord = require('../models/PatientRecord');

// @desc    Get all beds/wards
// @route   GET /api/beds
exports.getAllBeds = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.wardType) filter.wardType = req.query.wardType;
    if (req.query.isOccupied !== undefined) filter.isOccupied = req.query.isOccupied === 'true';
    if (req.query.wardName) filter.wardName = { $regex: req.query.wardName, $options: 'i' };
    if (req.query.floor) filter.floor = req.query.floor;

    const beds = await BedWard.find(filter)
      .populate('currentPatient', 'firstName lastName email')
      .sort({ wardName: 1, bedNumber: 1 });

    res.status(200).json({
      success: true,
      count: beds.length,
      data: beds,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get bed by ID
// @route   GET /api/beds/:id
exports.getBedById = async (req, res, next) => {
  try {
    const bed = await BedWard.findById(req.params.id)
      .populate('currentPatient', 'firstName lastName email phone');

    if (!bed) {
      return res.status(404).json({
        success: false,
        message: 'Bed/ward not found',
      });
    }

    res.status(200).json({
      success: true,
      data: bed,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create bed/ward
// @route   POST /api/beds
exports.createBed = async (req, res, next) => {
  try {
    const bed = await BedWard.create(req.body);

    res.status(201).json({
      success: true,
      data: bed,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update bed/ward
// @route   PUT /api/beds/:id
exports.updateBed = async (req, res, next) => {
  try {
    const bed = await BedWard.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!bed) {
      return res.status(404).json({
        success: false,
        message: 'Bed/ward not found',
      });
    }

    res.status(200).json({
      success: true,
      data: bed,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign patient to bed
// @route   PUT /api/beds/:id/assign
exports.assignPatient = async (req, res, next) => {
  try {
    const { patientId } = req.body;

    const bed = await BedWard.findById(req.params.id);
    if (!bed) {
      return res.status(404).json({
        success: false,
        message: 'Bed/ward not found',
      });
    }

    if (bed.isOccupied) {
      return res.status(400).json({
        success: false,
        message: 'This bed is already occupied',
      });
    }

    bed.isOccupied = true;
    bed.currentPatient = patientId;
    bed.admissionDate = new Date();
    bed.dischargeDate = null;
    await bed.save();

    // Update patient record with current bed
    await PatientRecord.findOneAndUpdate(
      { user: patientId },
      { currentBed: bed._id }
    );

    await bed.populate('currentPatient', 'firstName lastName email');

    res.status(200).json({
      success: true,
      message: 'Patient assigned to bed successfully',
      data: bed,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Discharge patient from bed
// @route   PUT /api/beds/:id/discharge
exports.dischargePatient = async (req, res, next) => {
  try {
    const bed = await BedWard.findById(req.params.id);
    if (!bed) {
      return res.status(404).json({
        success: false,
        message: 'Bed/ward not found',
      });
    }

    if (!bed.isOccupied) {
      return res.status(400).json({
        success: false,
        message: 'This bed is not occupied',
      });
    }

    const patientId = bed.currentPatient;

    bed.isOccupied = false;
    bed.dischargeDate = new Date();
    bed.currentPatient = null;
    await bed.save();

    // Clear current bed from patient record
    if (patientId) {
      await PatientRecord.findOneAndUpdate(
        { user: patientId },
        { currentBed: null }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Patient discharged successfully',
      data: bed,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get occupancy stats
// @route   GET /api/beds/stats/occupancy
exports.getOccupancyStats = async (req, res, next) => {
  try {
    const stats = await BedWard.aggregate([
      {
        $group: {
          _id: '$wardType',
          total: { $sum: 1 },
          occupied: {
            $sum: { $cond: ['$isOccupied', 1, 0] },
          },
          available: {
            $sum: { $cond: ['$isOccupied', 0, 1] },
          },
        },
      },
      {
        $project: {
          wardType: '$_id',
          total: 1,
          occupied: 1,
          available: 1,
          occupancyRate: {
            $cond: [
              { $eq: ['$total', 0] },
              0,
              { $multiply: [{ $divide: ['$occupied', '$total'] }, 100] },
            ],
          },
          _id: 0,
        },
      },
      { $sort: { wardType: 1 } },
    ]);

    const overall = await BedWard.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          occupied: { $sum: { $cond: ['$isOccupied', 1, 0] } },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      overall: overall[0]
        ? {
            total: overall[0].total,
            occupied: overall[0].occupied,
            available: overall[0].total - overall[0].occupied,
            occupancyRate:
              overall[0].total > 0
                ? ((overall[0].occupied / overall[0].total) * 100).toFixed(1)
                : 0,
          }
        : { total: 0, occupied: 0, available: 0, occupancyRate: 0 },
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};
