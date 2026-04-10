const express = require('express');
const router = express.Router();
const { getAllEmployees, getEmployeeById } = require('../controllers/employeeController');
const authMiddleware = require('../middleware/auth');

router.get('/', authMiddleware, getAllEmployees);
router.get('/:id', authMiddleware, getEmployeeById);

module.exports = router;
