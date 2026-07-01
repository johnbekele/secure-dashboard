const express = require('express');
const router = express.Router();
const bedWardController = require('../controllers/bedWard.controller');
const protect = require('../middleware/auth');
const authorize = require('../middleware/role');

router.use(protect);

router.get('/stats/occupancy', authorize('admin'), bedWardController.getOccupancyStats);
router.get('/', bedWardController.getAllBeds);
router.get('/:id', bedWardController.getBedById);
router.post('/', authorize('admin'), bedWardController.createBed);
router.put('/:id', authorize('admin'), bedWardController.updateBed);
router.put('/:id/assign', authorize('admin', 'doctor'), bedWardController.assignPatient);
router.put('/:id/discharge', authorize('admin', 'doctor'), bedWardController.dischargePatient);

module.exports = router;
