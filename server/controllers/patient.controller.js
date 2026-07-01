const PatientRecord = require('../models/PatientRecord');
const User = require('../models/User');

// @desc    Get all patients
// @route   GET /api/patients
exports.getAllPatients = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const records = await PatientRecord.find()
      .populate('user', 'firstName lastName email phone gender dateOfBirth')
      .populate('currentBed', 'wardName bedNumber wardType')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await PatientRecord.countDocuments();

    res.status(200).json({
      success: true,
      data: records,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get patient by ID
// @route   GET /api/patients/:id
exports.getPatientById = async (req, res, next) => {
  try {
    const record = await PatientRecord.findById(req.params.id)
      .populate('user', 'firstName lastName email phone gender dateOfBirth address')
      .populate('currentBed', 'wardName bedNumber wardType');

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Patient record not found',
      });
    }

    res.status(200).json({
      success: true,
      data: record,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create patient record
// @route   POST /api/patients
exports.createPatientRecord = async (req, res, next) => {
  try {
    const existingRecord = await PatientRecord.findOne({ user: req.body.user });
    if (existingRecord) {
      return res.status(400).json({
        success: false,
        message: 'Patient record already exists for this user',
      });
    }

    const user = await User.findById(req.body.user);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const record = await PatientRecord.create(req.body);
    await record.populate('user', 'firstName lastName email');

    res.status(201).json({
      success: true,
      data: record,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update patient record
// @route   PUT /api/patients/:id
exports.updatePatientRecord = async (req, res, next) => {
  try {
    const record = await PatientRecord.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('user', 'firstName lastName email')
      .populate('currentBed', 'wardName bedNumber wardType');

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Patient record not found',
      });
    }

    res.status(200).json({
      success: true,
      data: record,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get medical history
// @route   GET /api/patients/:id/medical-history
exports.getMedicalHistory = async (req, res, next) => {
  try {
    const record = await PatientRecord.findById(req.params.id)
      .select('medicalHistory user')
      .populate('user', 'firstName lastName');

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Patient record not found',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        patient: record.user,
        medicalHistory: record.medicalHistory,
      },
    });
  } catch (error) {
    next(error);
  }
};
