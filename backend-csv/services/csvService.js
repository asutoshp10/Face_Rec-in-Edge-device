const fs = require("fs");
const path = require("path");
const csvParser = require("csv-parser");
const { v5: uuidv5 } = require("uuid");

const CSV_PATH = path.resolve(
  __dirname,
  "..",
  process.env.CSV_PATH || "../log.csv",
);
const NAMESPACE = "6ba7b810-9dad-11d1-80b4-00c04fd430c8";

// Cache
let cachedData = null;
let lastModified = null;

// Generate deterministic UUID from a string
const generateId = (str) => uuidv5(str, NAMESPACE);

// Parse time string "HH-MM-SS" to { hours, minutes, seconds }
const parseTime = (timeStr) => {
  const [h, m, s] = timeStr.split("-").map(Number);
  return { hours: h, minutes: m, seconds: s };
};

// Build full Date from date string "YYYY-MM-DD" and time string "HH-MM-SS"
const buildTimestamp = (dateStr, timeStr) => {
  const { hours, minutes, seconds } = parseTime(timeStr);
  const d = new Date(dateStr);
  d.setHours(hours, minutes, seconds, 0);
  return d;
};

// Read and parse CSV, with file-change caching
const readCSV = () => {
  return new Promise((resolve, reject) => {
    try {
      const stat = fs.statSync(CSV_PATH);
      if (cachedData && lastModified && stat.mtimeMs === lastModified) {
        return resolve(cachedData);
      }

      const rows = [];
      fs.createReadStream(CSV_PATH)
        .pipe(csvParser())
        .on("data", (row) => {
          if (row.Name && row.Name !== "Unknown") {
            rows.push({
              name: row.Name.trim(),
              date: row.Date.trim(),
              time: row.Time.trim(),
              status: row.Status.trim(),
              imagePath: row.Image_Path ? row.Image_Path.trim() : "",
            });
          }
        })
        .on("end", () => {
          cachedData = rows;
          lastModified = stat.mtimeMs;
          resolve(rows);
        })
        .on("error", reject);
    } catch (err) {
      reject(err);
    }
  });
};

// Derive unique employees from CSV rows
const getEmployees = async () => {
  const rows = await readCSV();
  const employeeMap = {};

  rows.forEach((row) => {
    if (!employeeMap[row.name]) {
      employeeMap[row.name] = {
        id: generateId(`employee-${row.name}`),
        name: row.name,
        email: `${row.name.toLowerCase().replace(/[^a-z0-9]/g, "")}@faceattend.local`,
        createdAt: buildTimestamp(row.date, row.time).toISOString(),
        updatedAt: buildTimestamp(row.date, row.time).toISOString(),
      };
    }
  });

  return Object.values(employeeMap);
};

// Get all attendance records — one record per CSV row, status taken directly from CSV
const getAttendanceRecords = async () => {
  const rows = await readCSV();
  const employees = await getEmployees();
  const empMap = {};
  employees.forEach((e) => {
    empMap[e.name] = e;
  });

  const records = rows.map((row, index) => {
    const emp = empMap[row.name];
    const timestamp = buildTimestamp(row.date, row.time);

    return {
      id: generateId(`att-${row.name}-${row.date}-${row.time}-${index}`),
      employeeId: emp ? emp.id : generateId(`employee-${row.name}`),
      timestamp: timestamp.toISOString(),
      status: row.status.toLowerCase(),
      date: row.date,
      imagePath: row.imagePath,
      createdAt: timestamp.toISOString(),
      updatedAt: timestamp.toISOString(),
      employee: emp || null,
    };
  });

  // Sort by timestamp DESC
  records.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  return records;
};

// Invalidate cache (used when CSV is updated externally)
const invalidateCache = () => {
  cachedData = null;
  lastModified = null;
};

module.exports = {
  readCSV,
  getEmployees,
  getAttendanceRecords,
  invalidateCache,
  generateId,
};
