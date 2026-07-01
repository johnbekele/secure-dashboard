const express = require('express');
const router = express.Router();
const prescriptionController = require('../controllers/prescription.controller');
const { prescriptionValidator } = require('../validators/prescription.validator');
const validate = require('../middleware/validate');
const protect = require('../middleware/auth');
const authorize = require('../middleware/role');

router.use(protect);

router.get('/', prescriptionController.getAllPrescriptions);
router.get('/:id', prescriptionController.getPrescriptionById);
router.post('/', authorize('admin', 'doctor'), prescriptionValidator, validate, prescriptionController.createPrescription);
router.put('/:id', authorize('admin', 'doctor'), prescriptionController.updatePrescription);
router.get('/patient/:patientId', authorize('admin', 'doctor', 'patient'), prescriptionController.getByPatient);

module.exports = router;
