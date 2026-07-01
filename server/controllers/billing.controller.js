const Billing = require('../models/Billing');

// @desc    Get all billing records
// @route   GET /api/billing
exports.getAllBillings = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;
    if (req.user.role === 'patient') filter.patient = req.user._id;

    const billings = await Billing.find(filter)
      .populate('patient', 'firstName lastName email')
      .populate('appointment', 'date timeSlot type')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Billing.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: billings,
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

// @desc    Get billing by ID
// @route   GET /api/billing/:id
exports.getBillingById = async (req, res, next) => {
  try {
    const billing = await Billing.findById(req.params.id)
      .populate('patient', 'firstName lastName email phone')
      .populate('appointment', 'date timeSlot type doctor');

    if (!billing) {
      return res.status(404).json({
        success: false,
        message: 'Billing record not found',
      });
    }

    res.status(200).json({
      success: true,
      data: billing,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create billing record
// @route   POST /api/billing
exports.createBilling = async (req, res, next) => {
  try {
    const billing = await Billing.create(req.body);
    await billing.populate('patient', 'firstName lastName email');

    res.status(201).json({
      success: true,
      data: billing,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update billing (mark as paid)
// @route   PUT /api/billing/:id
exports.updateBilling = async (req, res, next) => {
  try {
    const billing = await Billing.findById(req.params.id);

    if (!billing) {
      return res.status(404).json({
        success: false,
        message: 'Billing record not found',
      });
    }

    if (req.body.paymentStatus) billing.paymentStatus = req.body.paymentStatus;
    if (req.body.paymentMethod) billing.paymentMethod = req.body.paymentMethod;
    if (req.body.discount !== undefined) billing.discount = req.body.discount;
    if (req.body.tax !== undefined) billing.tax = req.body.tax;

    if (req.body.paymentStatus === 'paid') {
      billing.paidAt = new Date();
    }

    // Recalculate net amount
    billing.netAmount = billing.totalAmount - (billing.discount || 0) + (billing.tax || 0);

    await billing.save();
    await billing.populate('patient', 'firstName lastName email');

    res.status(200).json({
      success: true,
      data: billing,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get billing by patient
// @route   GET /api/billing/patient/:patientId
exports.getByPatient = async (req, res, next) => {
  try {
    const billings = await Billing.find({ patient: req.params.patientId })
      .populate('appointment', 'date timeSlot type')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: billings.length,
      data: billings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get revenue stats (monthly aggregation)
// @route   GET /api/billing/stats/revenue
exports.getRevenueStats = async (req, res, next) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();

    const stats = await Billing.aggregate([
      {
        $match: {
          paymentStatus: 'paid',
          paidAt: {
            $gte: new Date(`${year}-01-01`),
            $lte: new Date(`${year}-12-31T23:59:59.999Z`),
          },
        },
      },
      {
        $group: {
          _id: { $month: '$paidAt' },
          totalRevenue: { $sum: '$netAmount' },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
      {
        $project: {
          month: '$_id',
          totalRevenue: 1,
          count: 1,
          _id: 0,
        },
      },
    ]);

    const totalAnnual = stats.reduce((sum, s) => sum + s.totalRevenue, 0);

    res.status(200).json({
      success: true,
      year,
      totalAnnualRevenue: totalAnnual,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};
