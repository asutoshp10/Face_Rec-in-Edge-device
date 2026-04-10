'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, UserCheck, Clock, UserX, TrendingUp, Activity } from 'lucide-react';
import StatsCard from '@/components/StatsCard';
import { CardSkeleton } from '@/components/Skeleton';
import { fetchDashboardSummary } from '@/lib/api';
import { DashboardSummary, Attendance } from '@/lib/types';

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const { data } = await fetchDashboardSummary();
      setSummary(data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Overview of attendance metrics</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          <>
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : summary ? (
          <>
            <StatsCard
              title="Total Employees"
              value={summary.totalEmployees}
              subtitle="Registered employees"
              icon={Users}
              color="blue"
              delay={0}
            />
            <StatsCard
              title="Present Today"
              value={summary.todayPresent}
              subtitle={`${summary.attendanceRate}% attendance rate`}
              icon={UserCheck}
              color="green"
              delay={0.1}
            />
            <StatsCard
              title="Late Today"
              value={summary.todayLate}
              subtitle="Arrived after 9:00 AM"
              icon={Clock}
              color="yellow"
              delay={0.2}
            />
            <StatsCard
              title="Absent Today"
              value={summary.todayAbsent}
              subtitle="Not marked present"
              icon={UserX}
              color="red"
              delay={0.3}
            />
          </>
        ) : null}
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Chart Placeholder */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6"
        >
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp size={20} className="text-primary-600" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Weekly Attendance</h2>
          </div>

          {loading ? (
            <div className="h-48 animate-pulse bg-gray-100 dark:bg-gray-800 rounded-xl" />
          ) : summary?.weeklyStats ? (
            <div className="flex items-end gap-2 h-48">
              {summary.weeklyStats.map((day, i) => {
                const maxCount = Math.max(...summary.weeklyStats.map((d) => d.count), 1);
                const height = (day.count / maxCount) * 100;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-xs text-gray-500 font-medium">{day.count}</span>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${height}%` }}
                      transition={{ duration: 0.5, delay: 0.5 + i * 0.05 }}
                      className="w-full bg-gradient-to-t from-primary-600 to-primary-400 rounded-t-lg min-h-[4px]"
                    />
                    <span className="text-[10px] text-gray-400">
                      {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No data available</div>
          )}
        </motion.div>

        {/* Recent Attendance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6"
        >
          <div className="flex items-center gap-2 mb-6">
            <Activity size={20} className="text-primary-600" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Activity</h2>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-3 animate-pulse">
                  <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded" />
                    <div className="h-3 w-24 bg-gray-100 dark:bg-gray-800 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : summary?.recentAttendance && summary.recentAttendance.length > 0 ? (
            <div className="space-y-3">
              {summary.recentAttendance.map((record: Attendance, i: number) => (
                <motion.div
                  key={record.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + i * 0.05 }}
                  className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    <span className="text-sm font-semibold text-primary-700 dark:text-primary-300">
                      {record.employee?.name?.charAt(0) || '?'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {record.employee?.name || 'Unknown'}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(record.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    record.status === 'present'
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                      : record.status === 'late'
                      ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                      : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                  }`}>
                    {record.status}
                  </span>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No recent activity</div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
