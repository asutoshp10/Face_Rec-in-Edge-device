const express = require("express");
const http = require("http");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const { initSocket, getIO } = require("./config/socket");
const {
  invalidateCache,
  getAttendanceRecords,
} = require("./services/csvService");
const { sendAttendanceEmail } = require("./services/emailService");
const errorHandler = require("./middleware/errorHandler");

// Routes
const employeeRoutes = require("./routes/employeeRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
initSocket(server);

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static images from captures folder
const CAPTURES_PATH = path.resolve(__dirname, "../captures");
app.use("/captures", express.static(CAPTURES_PATH));

// API Routes
app.use("/api/employees", employeeRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/dashboard-summary", dashboardRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    source: "csv",
    timestamp: new Date().toISOString(),
  });
});

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Watch CSV file for changes and emit socket events
const CSV_PATH = path.resolve(__dirname, process.env.CSV_PATH || "../log.csv");

const startServer = async () => {
  try {
    // Verify CSV exists
    if (!fs.existsSync(CSV_PATH)) {
      console.error(`[CSV] File not found: ${CSV_PATH}`);
      process.exit(1);
    }
    console.log(`[CSV] Reading from: ${CSV_PATH}`);

    // Watch CSV for changes
    let debounceTimer = null;
    fs.watch(CSV_PATH, (eventType) => {
      if (eventType === "change") {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(async () => {
          console.log("[CSV] File changed, invalidating cache...");
          invalidateCache();
          try {
            const records = await getAttendanceRecords();
            if (records.length > 0) {
              const latest = records[0];
              const io = getIO();
              io.emit("new-attendance", {
                id: latest.id,
                employeeName: latest.employee?.name || "Unknown",
                employeeEmail: latest.employee?.email || "",
                status: latest.status,
                timestamp: latest.timestamp,
                message: `${latest.employee?.name} marked ${latest.status} at ${new Date(latest.timestamp).toLocaleTimeString()}`,
              });
              console.log(
                `[Socket] Emitted new-attendance for ${latest.employee?.name}`,
              );

              // Send email notification
              await sendAttendanceEmail(
                latest.employee?.name || "Unknown",
                latest.timestamp,
                latest.status,
                latest.imagePath,
              );
            }
          } catch (err) {
            console.error("[CSV] Error reading after change:", err.message);
          }
        }, 500);
      }
    });

    server.listen(PORT, () => {
      console.log(`[Server] Running on http://localhost:${PORT}`);
      console.log(`[Socket] WebSocket server ready`);
      console.log(`[CSV] Watching for file changes...`);
    });
  } catch (error) {
    console.error("[Server] Failed to start:", error.message);
    process.exit(1);
  }
};

startServer();
