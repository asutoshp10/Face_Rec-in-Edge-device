const { getAttendanceRecords, getEmployees } = require('../services/csvService');

// GET /attendance
const getAllAttendance = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, date, search, sortBy = 'timestamp', sortOrder = 'DESC' } = req.query;
    let records = await getAttendanceRecords();

    // Filter by status
    if (status) {
      records = records.filter((r) => r.status === status);
    }

    // Filter by date
    if (date) {
      records = records.filter((r) => r.date === date);
    }

    // Filter by search (employee name/email)
    if (search) {
      const q = search.toLowerCase();
      records = records.filter(
        (r) =>
          r.employee?.name?.toLowerCase().includes(q) ||
          r.employee?.email?.toLowerCase().includes(q)
      );
    }

    // Sort
    records.sort((a, b) => {
      let valA = a[sortBy] || a.timestamp;
      let valB = b[sortBy] || b.timestamp;
      if (sortBy === 'timestamp' || sortBy === 'entryTime') {
        valA = new Date(valA);
        valB = new Date(valB);
      }
      if (sortOrder.toUpperCase() === 'ASC') return valA > valB ? 1 : -1;
      return valA < valB ? 1 : -1;
    });

    const total = records.length;
    const offset = (page - 1) * limit;
    const paginated = records.slice(offset, offset + parseInt(limit));

    res.json({
      attendance: paginated,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

// GET /attendance/:employeeId
const getEmployeeAttendance = async (req, res, next) => {
  try {
    const { employeeId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const employees = await getEmployees();
    const employee = employees.find((e) => e.id === employeeId);
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const allRecords = await getAttendanceRecords();
    const records = allRecords.filter((r) => r.employeeId === employeeId);

    const total = records.length;
    const offset = (page - 1) * limit;
    const paginated = records.slice(offset, offset + parseInt(limit));

    res.json({
      employee,
      attendance: paginated,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllAttendance, getEmployeeAttendance };
