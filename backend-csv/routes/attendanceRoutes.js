const express = require('express');
const router = express.Router();
const { getAllAttendance, getEmployeeAttendance } = require('../controllers/attendanceController');
const authMiddleware = require('../middleware/auth');

router.get('/', authMiddleware, getAllAttendance);
router.get('/:employeeId', authMiddleware, getEmployeeAttendance);

module.exports = router;
