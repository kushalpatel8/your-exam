import { Route, Routes } from 'react-router-dom';
import { ROUTES } from '../constants/routes.js';
import AuthLayout from '../layouts/AuthLayout.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import MainLayout from '../layouts/MainLayout.jsx';
import AIChat from '../Pages/AI/AIChat.jsx';
import AIExplanation from '../Pages/AI/AIExplanation.jsx';
import AIQuestionGenerator from '../Pages/AI/AIQuestionGenerator.jsx';
import AITutor from '../Pages/AI/AITutor.jsx';
import Bookmarks from '../Pages/Bookmarks/Bookmarks.jsx';
import Dashboard from '../Pages/Dashboard/Dashboard.jsx';
import ExamSelection from '../Pages/Dashboard/ExamSelection.jsx';
import GATEDashboard from '../Pages/Dashboard/GATEDashboard.jsx';
import JEEDashboard from '../Pages/Dashboard/JEEDashboard.jsx';
import NEETDashboard from '../Pages/Dashboard/NEETDashboard.jsx';
import UPSCDashboard from '../Pages/Dashboard/UPSCDashboard';
import GATEBranches from '../Pages/GATE/GATEBranches.jsx';
import GATEPYQ from '../Pages/GATE/GATEPYQ.jsx';
import GATERevision from '../Pages/GATE/GATERevision.jsx';
import GATESTudyMaterial from '../Pages/GATE/GATESTudyMaterial.jsx';
import GATESubjects from '../Pages/GATE/GATESubjects.jsx';
import GATETopic from '../Pages/GATE/GATETopic.jsx';
import Landing from '../Pages/Landing.jsx';
import Login from '../Pages/Login.jsx';
import NotFound from '../Pages/NotFound.jsx';
import Practice from '../Pages/Practice/Practice.jsx';
import PracticeHistory from '../Pages/Practice/PracticeHistory.jsx';
import PracticeResult from '../Pages/Practice/PracticeResult.jsx';
import PracticeSetup from '../Pages/Practice/PracticeSetup.jsx';
import PracticeTest from '../Pages/Practice/PracticeTest.jsx';
import Profile from '../Pages/Profile/Profile.jsx';
import Settings from '../Pages/Profile/Settings.jsx';
import Register from '../Pages/Register.jsx';
import Search from '../Pages/Search/Search.jsx';
import SearchHistory from '../Pages/Search/SearchHistory.jsx';
import UPSCPYQ from '../Pages/UPSC/UPSCPYQ.jsx';
import UPSCRevision from '../Pages/UPSC/UPSCRevision.jsx';
import UPSCStudyMaterial from '../Pages/UPSC/UPSCStudyMaterial.jsx';
import UPSCSubjects from '../Pages/UPSC/UPSCSubjects.jsx';
import UPSCTopic from '../Pages/UPSC/UPSCTopic.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import PublicRoute from './PublicRoute.jsx';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Landing */}
      <Route element={<MainLayout />}>
        <Route path={ROUTES.HOME} element={<Landing />} />
      </Route>

      {/* Guest-only Auth Routes */}
      <Route element={<PublicRoute redirectAuthenticated />}>
        <Route element={<AuthLayout />}>
          <Route path={ROUTES.LOGIN} element={<Login />} />
          <Route path={ROUTES.REGISTER} element={<Register />} />
        </Route>
      </Route>

      {/* Authenticated Workspace Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          {/* Dashboard */}
          <Route path={ROUTES.DASHBOARD} element={<Dashboard />} />
          <Route path={ROUTES.EXAM_SELECTION} element={<ExamSelection />} />
          <Route path={ROUTES.UPSC_DASHBOARD} element={<UPSCDashboard />} />
          <Route path={ROUTES.GATE_DASHBOARD} element={<GATEDashboard />} />
          <Route path={ROUTES.JEE_DASHBOARD} element={<JEEDashboard />} />
          <Route path={ROUTES.NEET_DASHBOARD} element={<NEETDashboard />} />

          {/* Search */}
          <Route path={ROUTES.SEARCH} element={<Search />} />
          <Route path={ROUTES.SEARCH_HISTORY} element={<SearchHistory />} />

          {/* UPSC */}
          <Route path={ROUTES.UPSC} element={<UPSCDashboard />} />
          <Route path={ROUTES.UPSC_SUBJECTS} element={<UPSCSubjects />} />
          <Route path={ROUTES.UPSC_TOPIC} element={<UPSCTopic />} />
          <Route path={ROUTES.UPSC_MATERIAL} element={<UPSCStudyMaterial />} />
          <Route path={ROUTES.UPSC_PYQ} element={<UPSCPYQ />} />
          <Route path={ROUTES.UPSC_REVISION} element={<UPSCRevision />} />

          {/* GATE */}
          <Route path={ROUTES.GATE} element={<GATEDashboard />} />
          <Route path={ROUTES.GATE_BRANCHES} element={<GATEBranches />} />
          <Route path={ROUTES.GATE_SUBJECTS} element={<GATESubjects />} />
          <Route path={ROUTES.GATE_TOPIC} element={<GATETopic />} />
          <Route path={ROUTES.GATE_MATERIAL} element={<GATESTudyMaterial />} />
          <Route path={ROUTES.GATE_PYQ} element={<GATEPYQ />} />
          <Route path={ROUTES.GATE_REVISION} element={<GATERevision />} />

          {/* AI */}
          <Route path={ROUTES.AI} element={<AITutor />} />
          <Route path={ROUTES.AI_EXPLAIN} element={<AIExplanation />} />
          <Route path={ROUTES.AI_GENERATOR} element={<AIQuestionGenerator />} />
          <Route path={ROUTES.AI_CHAT} element={<AIChat />} />

          {/* Practice */}
          <Route path={ROUTES.PRACTICE} element={<Practice />} />
          <Route path={ROUTES.PRACTICE_SETUP} element={<PracticeSetup />} />
          <Route path={ROUTES.PRACTICE_TEST} element={<PracticeTest />} />
          <Route path={ROUTES.PRACTICE_RESULT} element={<PracticeResult />} />
          <Route path={ROUTES.PRACTICE_HISTORY} element={<PracticeHistory />} />

          {/* Bookmarks & Profile */}
          <Route path={ROUTES.BOOKMARKS} element={<Bookmarks />} />
          <Route path={ROUTES.PROFILE} element={<Profile />} />
          <Route path={ROUTES.SETTINGS} element={<Settings />} />
        </Route>
      </Route>

      {/* 404 */}
      <Route element={<MainLayout />}>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
