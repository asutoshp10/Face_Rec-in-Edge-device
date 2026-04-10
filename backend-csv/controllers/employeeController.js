const { getEmployees, getAttendanceRecords } = require('../services/csvService');

// GET /employees
const getAllEmployees = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    let employees = await getEmployees();

    if (search) {
      const q = search.toLowerCase();
      employees = employees.filter(
        (e) => e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q)
      );
    }

    const total = employees.length;
    const offset = (page - 1) * limit;
    const paginated = employees.slice(offset, offset + parseInt(limit));

    res.json({
      employees: paginated,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

// GET /employees/:id
const getEmployeeById = async (req, res, next) => {
  try {
    const employees = await getEmployees();
    const employee = employees.find((e) => e.id === req.params.id);

    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const allRecords = await getAttendanceRecords();
    const attendances = allRecords
      .filter((r) => r.employeeId === employee.id)
      .slice(0, 30)
      .map(({ employee: _, ...rest }) => rest);

    res.json({ ...employee, attendances });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllEmployees, getEmployeeById };
