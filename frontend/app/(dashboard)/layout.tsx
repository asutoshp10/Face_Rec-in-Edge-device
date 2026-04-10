'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Toaster } from 'react-hot-toast';
import toast from 'react-hot-toast';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';
import { useSocket } from '@/hooks/useSocket';
import { useTheme } from '@/hooks/useTheme';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const { isConnected, notifications, unreadCount, markAllRead, clearNotifications } = useSocket();

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (isLoggedIn !== 'true') {
      router.replace('/login');
    }
  }, [router]);

  // Show toast on new notification
  useEffect(() => {
    if (notifications.length > 0 && !notifications[0].read) {
      const latest = notifications[0];
      toast(latest.message, {
        icon: latest.status === 'present' ? '✅' : latest.status === 'late' ? '⚠️' : '❌',
        duration: 4000,
        style: {
          borderRadius: '12px',
          background: isDark ? '#1f2937' : '#fff',
          color: isDark ? '#fff' : '#111827',
          fontSize: '14px',
        },
      });
    }
  }, [notifications.length]);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Toaster position="top-right" />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          isDark={isDark}
          toggleTheme={toggleTheme}
          notifications={notifications}
          unreadCount={unreadCount}
          isConnected={isConnected}
          onMarkAllRead={markAllRead}
          onClearNotifications={clearNotifications}
        />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
