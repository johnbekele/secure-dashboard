const LabReport = require('../models/LabReport');

// @desc    Get all lab reports
// @route   GET /api/lab-reports
exports.getAllLabReports = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.overallStatus) filter.overallStatus = req.query.overallStatus;
    if (req.user.role === 'patient') filter.patient = req.user._id;
    if (req.user.role === 'doctor') filter.doctor = req.user._id;

    const reports = await LabReport.find(filter)
      .populate('patient', 'firstName lastName email')
      .populate('doctor', 'firstName lastName email')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await LabReport.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: reports,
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

// @desc    Get lab report by ID
// @route   GET /api/lab-reports/:id
exports.getLabReportById = async (req, res, next) => {
  try {
    const report = await LabReport.findById(req.params.id)
      .populate('patient', 'firstName lastName email phone')
      .populate('doctor', 'firstName lastName email');

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Lab report not found',
      });
    }

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create lab report
// @route   POST /api/lab-reports
exports.createLabReport = async (req, res, next) => {
  try {
    const reportData = {
      ...req.body,
      doctor: req.user.role === 'doctor' ? req.user._id : req.body.doctor,
    };

    const report = await LabReport.create(reportData);
    await report.populate('patient', 'firstName lastName email');
    await report.populate('doctor', 'firstName lastName email');

    res.status(201).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update lab report
// @route   PUT /api/lab-reports/:id
exports.updateLabReport = async (req, res, next) => {
  try {
    const report = await LabReport.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('patient', 'firstName lastName email')
      .populate('doctor', 'firstName lastName email');

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Lab report not found',
      });
    }

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get lab reports by patient
// @route   GET /api/lab-reports/patient/:patientId
exports.getByPatient = async (req, res, next) => {
  try {
    const reports = await LabReport.find({ patient: req.params.patientId })
      .populate('doctor', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reports.length,
      data: reports,
    });
  } catch (error) {
    next(error);
  }
};
