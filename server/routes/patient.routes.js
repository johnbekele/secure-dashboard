const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patient.controller');
const protect = require('../middleware/auth');
const authorize = require('../middleware/role');

router.use(protect);

router.get('/', authorize('admin', 'doctor'), patientController.getAllPatients);
router.get('/:id', authorize('admin', 'doctor', 'patient'), patientController.getPatientById);
router.post('/', authorize('admin', 'doctor'), patientController.createPatientRecord);
router.put('/:id', authorize('admin', 'doctor'), patientController.updatePatientRecord);
router.get('/:id/medical-history', authorize('admin', 'doctor', 'patient'), patientController.getMedicalHistory);

module.exports = router;
