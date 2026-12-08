import { Routes, Route, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquare,
  BookOpen,
  CalendarCheck,
  FileText,
  Briefcase,
  ShieldAlert,
  Bot,
  Award,
  ClipboardCheck,
  FileCheck2,
  GraduationCap,
  Users,
  Wrench
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StudentOverview from './StudentOverview';
import DailyAssessment from './DailyAssessment';
import StudentAssignments from './StudentAssignments';
import LearningHub from './LearningHub';
import StudentCommunity from './StudentCommunity';
import CampusUtilities from './CampusUtilities';
import TeacherContact from './TeacherContact';
import StudyMaterials from './StudyMaterials';
import StudentAttendance from './StudentAttendance';
import QuestionPapers from './QuestionPapers';
import PlacementRecords from './PlacementRecords';
import StudentComplaints from './StudentComplaints';
import AiDoubtSolver from './AiDoubtSolver';
import StudentResults from './StudentResults';

const STUDENT_NAV = [
  { to: '/student', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/student/assessments', label: 'Daily Academic Assessment', icon: ClipboardCheck },
  { to: '/student/assignments', label: 'Assignments', icon: FileCheck2 },
  { to: '/student/learning', label: 'Smart Learning Hub', icon: GraduationCap },
  { to: '/student/ai-solver', label: 'AI Doubt Solver', icon: Bot, badge: 'AI' },
  { to: '/student/teachers', label: 'Teacher Interaction', icon: MessageSquare },
  { to: '/student/materials', label: 'E-Books & Notes', icon: BookOpen },
  { to: '/student/attendance', label: 'Attendance & Remarks', icon: CalendarCheck },
  { to: '/student/papers', label: 'Question Papers', icon: FileText },
  { to: '/student/placements', label: 'Career & Placements', icon: Briefcase },
  { to: '/student/community', label: 'Student Community', icon: Users },
  { to: '/student/results', label: 'Marks & Results', icon: Award },
  { to: '/student/utilities', label: 'College Utilities', icon: Wrench },
  { to: '/student/complaints', label: 'Faculty Complaints', icon: ShieldAlert }
];

export default function StudentDashboard() {
  return (
    <DashboardLayout navItems={STUDENT_NAV} roleLabel="Student Portal">
      <Routes>
        <Route index element={<StudentOverview />} />
        <Route path="assessments" element={<DailyAssessment />} />
        <Route path="assignments" element={<StudentAssignments />} />
        <Route path="learning" element={<LearningHub />} />
        <Route path="teachers" element={<TeacherContact />} />
        <Route path="materials" element={<StudyMaterials />} />
        <Route path="attendance" element={<StudentAttendance />} />
        <Route path="papers" element={<QuestionPapers />} />
        <Route path="placements" element={<PlacementRecords />} />
        <Route path="community" element={<StudentCommunity />} />
        <Route path="utilities" element={<CampusUtilities />} />
        <Route path="complaints" element={<StudentComplaints />} />
        <Route path="ai-solver" element={<AiDoubtSolver />} />
        <Route path="results" element={<StudentResults />} />
        <Route path="*" element={<Navigate to="/student" replace />} />
      </Routes>
    </DashboardLayout>
  );
}
