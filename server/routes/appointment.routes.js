const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointment.controller');
const { appointmentValidator } = require('../validators/appointment.validator');
const validate = require('../middleware/validate');
const protect = require('../middleware/auth');
const authorize = require('../middleware/role');

router.use(protect);

router.get('/available-slots', appointmentController.getAvailableSlots);
router.get('/', appointmentController.getAllAppointments);
router.get('/:id', appointmentController.getAppointmentById);
router.post('/', appointmentValidator, validate, appointmentController.createAppointment);
router.put('/:id', authorize('admin', 'doctor'), appointmentController.updateAppointment);
router.put('/:id/cancel', appointmentController.cancelAppointment);

module.exports = router;
