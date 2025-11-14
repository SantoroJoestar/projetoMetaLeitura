import { Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import { AuthLayout } from './components/AuthLayout.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { SidebarLayout } from './components/SidebarLayout.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';
import { LibraryPage } from './pages/LibraryPage.jsx';
import { GoalsPage } from './pages/GoalsPage.jsx';
import { SessionsPage } from './pages/SessionsPage.jsx';
import { StatsPage } from './pages/StatsPage.jsx';
import { AchievementsPage } from './pages/AchievementsPage.jsx';
import { AllAchievementsPage } from './pages/AllAchievementsPage.jsx';
import { SocialFeedPage } from './pages/SocialFeedPage.jsx';
import { CommunitiesPage } from './pages/CommunitiesPage.jsx';
import { CommunityDetailPage } from './pages/CommunityDetailPage.jsx';
import { CommunityPostPage } from './pages/CommunityPostPage.jsx';
import { ChatPage } from './pages/ChatPage.jsx';
import { MoodPage } from './pages/MoodPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/cadastro" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<SidebarLayout />}>
          <Route path="/" element={<Navigate to="/perfil" replace />} />
          <Route path="/perfil" element={<ProfilePage />} />
          <Route path="/biblioteca" element={<LibraryPage />} />
          <Route path="/metas" element={<GoalsPage />} />
          <Route path="/sessoes" element={<SessionsPage />} />
          <Route path="/estatisticas" element={<StatsPage />} />
          <Route path="/conquistas" element={<AchievementsPage />} />
          <Route path="/conquistas/todas" element={<AllAchievementsPage />} />
          <Route path="/resenhas" element={<SocialFeedPage />} />
          <Route path="/comunidades" element={<CommunitiesPage />} />
          <Route path="/comunidades/:communityId" element={<CommunityDetailPage />} />
          <Route path="/comunidades/:communityId/posts/:postId" element={<CommunityPostPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/humor" element={<MoodPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

