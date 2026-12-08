import { Routes, Route, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  BookOpen,
  FileText,
  MessageSquare,
  Award,
  ClipboardCheck,
  FileCheck2
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import FacultyOverview from './FacultyOverview';
import FacultyAssessments from './FacultyAssessments';
import FacultyAssignments from './FacultyAssignments';
import FacultyStudents from './FacultyStudents';
import FacultyAttendance from './FacultyAttendance';
import FacultyMaterials from './FacultyMaterials';
import FacultyPapers from './FacultyPapers';
import FacultyMessages from './FacultyMessages';
import FacultyMarks from './FacultyMarks';

const FACULTY_NAV = [
  { to: '/faculty', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/faculty/assessments', label: 'Academic Assessments', icon: ClipboardCheck },
  { to: '/faculty/assignments', label: 'Assignments & Leaves', icon: FileCheck2 },
  { to: '/faculty/students', label: 'Assigned Students', icon: Users },
  { to: '/faculty/attendance', label: 'Mark Attendance', icon: CalendarCheck },
  { to: '/faculty/marks', label: 'Semester Marks', icon: Award },
  { to: '/faculty/messages', label: 'Student Doubts', icon: MessageSquare },
  { to: '/faculty/materials', label: 'Upload Notes', icon: BookOpen },
  { to: '/faculty/papers', label: 'Upload PYQs', icon: FileText }
];

export default function FacultyDashboard() {
  return (
    <DashboardLayout navItems={FACULTY_NAV} roleLabel="Faculty Portal">
      <Routes>
        <Route index element={<FacultyOverview />} />
        <Route path="assessments" element={<FacultyAssessments />} />
        <Route path="assignments" element={<FacultyAssignments />} />
        <Route path="students" element={<FacultyStudents />} />
        <Route path="attendance" element={<FacultyAttendance />} />
        <Route path="materials" element={<FacultyMaterials />} />
        <Route path="papers" element={<FacultyPapers />} />
        <Route path="messages" element={<FacultyMessages />} />
        <Route path="marks" element={<FacultyMarks />} />
        <Route path="*" element={<Navigate to="/faculty" replace />} />
      </Routes>
    </DashboardLayout>
  );
}
