import { Routes, Route, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarCheck,
  BookOpen,
  Briefcase,
  Award,
  ShieldAlert,
  Calendar
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import AdminOverview from './AdminOverview';
import AdminOperations from './AdminOperations';
import AdminUsers from './AdminUsers';
import AdminAcademics from './AdminAcademics';
import AdminAttendance from './AdminAttendance';
import AdminResources from './AdminResources';
import AdminPlacements from './AdminPlacements';
import AdminResults from './AdminResults';
import AdminComplaints from './AdminComplaints';

const ADMIN_NAV = [
  { to: '/admin', label: 'College Analytics', icon: LayoutDashboard, end: true },
  { to: '/admin/operations', label: 'Timetable, Notices & Reports', icon: Calendar },
  { to: '/admin/users', label: 'Students & Faculty', icon: Users },
  { to: '/admin/academics', label: 'Depts, Subjects & Sems', icon: Building2 },
  { to: '/admin/attendance', label: 'Attendance Records', icon: CalendarCheck },
  { to: '/admin/resources', label: 'Notes & PYQs', icon: BookOpen },
  { to: '/admin/placements', label: 'Placements', icon: Briefcase },
  { to: '/admin/results', label: 'Semester Results', icon: Award },
  { to: '/admin/complaints', label: 'Faculty Complaints', icon: ShieldAlert, badge: 'Confidential' }
];

export default function AdminDashboard() {
  return (
    <DashboardLayout navItems={ADMIN_NAV} roleLabel="Admin Command Center">
      <Routes>
        <Route index element={<AdminOverview />} />
        <Route path="operations" element={<AdminOperations />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="academics" element={<AdminAcademics />} />
        <Route path="attendance" element={<AdminAttendance />} />
        <Route path="resources" element={<AdminResources />} />
        <Route path="placements" element={<AdminPlacements />} />
        <Route path="results" element={<AdminResults />} />
        <Route path="complaints" element={<AdminComplaints />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </DashboardLayout>
  );
}
