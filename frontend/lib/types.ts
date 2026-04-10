export interface Employee {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  attendances?: Attendance[];
}

export interface Attendance {
  id: string;
  employeeId: string;
  timestamp: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  employee?: Employee;
  imagePath?: string;
  entryTime?: string;
  exitTime?: string;
  durationHours?: number;
}

export interface DashboardSummary {
  totalEmployees: number;
  todayAttendance: number;
  todayPresent: number;
  todayLate: number;
  todayAbsent: number;
  attendanceRate: number;
  recentAttendance: Attendance[];
  weeklyStats: { date: string; count: number }[];
}

export interface Notification {
  id: string;
  employeeName: string;
  employeeEmail: string;
  status: string;
  timestamp: string;
  message: string;
  createdAt: string;
  read?: boolean;
}

export interface PaginatedResponse<T> {
  total: number;
  page: number;
  totalPages: number;
  [key: string]: T[] | number;
}
