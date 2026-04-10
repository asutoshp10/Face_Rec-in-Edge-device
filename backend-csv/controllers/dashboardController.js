const {
  getEmployees,
  getAttendanceRecords,
} = require("../services/csvService");

// GET /dashboard-summary
const getDashboardSummary = async (req, res, next) => {
  try {
    const employees = await getEmployees();
    const allRecords = await getAttendanceRecords();
    const totalEmployees = employees.length;

    // Today's date string
    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];

    const todayRecords = allRecords.filter((r) => r.date === todayStr);
    const todayAttendance = todayRecords.length;

    // Count unique employees who have an entry record today
    const entryNames = new Set(
      todayRecords
        .filter((r) => r.status === "entry")
        .map((r) => r.employee?.name),
    );
    const todayPresent = entryNames.size;
    const todayLate = 0;

    // Absent = total employees minus those who showed up today
    const presentNames = new Set(todayRecords.map((r) => r.employee?.name));
    const todayAbsent = totalEmployees - presentNames.size;

    // Recent attendance (last 5 records overall)
    const recentAttendance = allRecords.slice(0, 5);

    // Weekly stats (last 7 days)
    const weekDates = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      weekDates.push(d.toISOString().split("T")[0]);
    }

    const weeklyStats = weekDates.map((dateStr) => {
      const dayRecords = allRecords.filter((r) => r.date === dateStr);
      return { date: dateStr, count: dayRecords.length };
    });

    res.json({
      totalEmployees,
      todayAttendance,
      todayPresent,
      todayLate,
      todayAbsent,
      attendanceRate:
        totalEmployees > 0
          ? ((todayAttendance / totalEmployees) * 100).toFixed(1)
          : 0,
      recentAttendance,
      weeklyStats,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardSummary };
