const DoctorProfile = require('../models/DoctorProfile');
const User = require('../models/User');
const Appointment = require('../models/Appointment');

// @desc    Get all doctors
// @route   GET /api/doctors
exports.getAllDoctors = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.department) filter.department = req.query.department;
    if (req.query.specialization) {
      filter.specialization = { $regex: req.query.specialization, $options: 'i' };
    }
    if (req.query.isAvailable !== undefined) filter.isAvailable = req.query.isAvailable === 'true';

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const doctors = await DoctorProfile.find(filter)
      .populate('user', 'firstName lastName email phone avatar')
      .populate('department', 'name')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await DoctorProfile.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: doctors,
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

// @desc    Get doctor by ID
// @route   GET /api/doctors/:id
exports.getDoctorById = async (req, res, next) => {
  try {
    const doctor = await DoctorProfile.findById(req.params.id)
      .populate('user', 'firstName lastName email phone avatar gender')
      .populate('department', 'name description');

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found',
      });
    }

    res.status(200).json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create doctor profile
// @route   POST /api/doctors
exports.createDoctorProfile = async (req, res, next) => {
  try {
    const existingProfile = await DoctorProfile.findOne({ user: req.body.user });
    if (existingProfile) {
      return res.status(400).json({
        success: false,
        message: 'Doctor profile already exists for this user',
      });
    }

    const user = await User.findById(req.body.user);
    if (!user || user.role !== 'doctor') {
      return res.status(400).json({
        success: false,
        message: 'User not found or user is not a doctor',
      });
    }

    const doctor = await DoctorProfile.create(req.body);
    await doctor.populate('user', 'firstName lastName email');
    await doctor.populate('department', 'name');

    res.status(201).json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update doctor profile
// @route   PUT /api/doctors/:id
exports.updateDoctorProfile = async (req, res, next) => {
  try {
    const doctor = await DoctorProfile.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('user', 'firstName lastName email')
      .populate('department', 'name');

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found',
      });
    }

    res.status(200).json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get doctor's appointments
// @route   GET /api/doctors/:id/appointments
exports.getDoctorAppointments = async (req, res, next) => {
  try {
    const doctorProfile = await DoctorProfile.findById(req.params.id);
    if (!doctorProfile) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found',
      });
    }

    const filter = { doctor: doctorProfile.user };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.date) {
      const date = new Date(req.query.date);
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      filter.date = { $gte: date, $lt: nextDay };
    }

    const appointments = await Appointment.find(filter)
      .populate('patient', 'firstName lastName email phone')
      .populate('department', 'name')
      .sort({ date: 1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get doctor's patients
// @route   GET /api/doctors/:id/patients
exports.getDoctorPatients = async (req, res, next) => {
  try {
    const doctorProfile = await DoctorProfile.findById(req.params.id);
    if (!doctorProfile) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found',
      });
    }

    const appointments = await Appointment.find({ doctor: doctorProfile.user })
      .distinct('patient');

    const patients = await User.find({ _id: { $in: appointments } })
      .select('firstName lastName email phone gender dateOfBirth');

    res.status(200).json({
      success: true,
      count: patients.length,
      data: patients,
    });
  } catch (error) {
    next(error);
  }
};
