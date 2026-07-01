const express = require('express');
const router = express.Router();
const billingController = require('../controllers/billing.controller');
const { billingValidator } = require('../validators/billing.validator');
const validate = require('../middleware/validate');
const protect = require('../middleware/auth');
const authorize = require('../middleware/role');

router.use(protect);

router.get('/stats/revenue', authorize('admin'), billingController.getRevenueStats);
router.get('/', billingController.getAllBillings);
router.get('/:id', billingController.getBillingById);
router.post('/', authorize('admin'), billingValidator, validate, billingController.createBilling);
router.put('/:id', authorize('admin'), billingController.updateBilling);
router.get('/patient/:patientId', authorize('admin', 'patient'), billingController.getByPatient);

module.exports = router;
