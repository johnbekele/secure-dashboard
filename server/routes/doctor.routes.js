const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctor.controller');
const protect = require('../middleware/auth');
const authorize = require('../middleware/role');

router.use(protect);

router.get('/', doctorController.getAllDoctors);
router.get('/:id', doctorController.getDoctorById);
router.post('/', authorize('admin'), doctorController.createDoctorProfile);
router.put('/:id', authorize('admin', 'doctor'), doctorController.updateDoctorProfile);
router.get('/:id/appointments', authorize('admin', 'doctor'), doctorController.getDoctorAppointments);
router.get('/:id/patients', authorize('admin', 'doctor'), doctorController.getDoctorPatients);

module.exports = router;
