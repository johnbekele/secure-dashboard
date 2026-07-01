const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/department.controller');
const protect = require('../middleware/auth');
const authorize = require('../middleware/role');

router.get('/', protect, departmentController.getAllDepartments);
router.get('/:id', protect, departmentController.getDepartmentById);
router.post('/', protect, authorize('admin'), departmentController.createDepartment);
router.put('/:id', protect, authorize('admin'), departmentController.updateDepartment);
router.delete('/:id', protect, authorize('admin'), departmentController.deleteDepartment);

module.exports = router;
