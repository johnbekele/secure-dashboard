const express = require('express');
const router = express.Router();
const labReportController = require('../controllers/labReport.controller');
const protect = require('../middleware/auth');
const authorize = require('../middleware/role');

router.use(protect);

router.get('/', labReportController.getAllLabReports);
router.get('/:id', labReportController.getLabReportById);
router.post('/', authorize('admin', 'doctor'), labReportController.createLabReport);
router.put('/:id', authorize('admin', 'doctor'), labReportController.updateLabReport);
router.get('/patient/:patientId', authorize('admin', 'doctor', 'patient'), labReportController.getByPatient);

module.exports = router;
