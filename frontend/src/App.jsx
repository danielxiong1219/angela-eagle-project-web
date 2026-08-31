import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import Navbar from './components/Layout/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import CreatePost from './pages/CreatePost';
import PostDetail from './pages/PostDetail';
import Adopt from './pages/Adopt';
import Events from './pages/Events';
import Media from './pages/Media';
import CareGuides from './pages/CareGuides';
import About from './pages/About';
import Suggestions from './pages/Suggestions';

// Admin Pages
import Finance from './pages/Admin/Finance';
import AdminEvents from './pages/Admin/Events';
import RecycleBin from './pages/Admin/RecycleBin';
import GuideAdmin from './pages/Admin/GuideAdmin';
import AdoptApplications from './pages/Admin/AdoptApplications';
import UserManagement from './pages/Admin/UserManagement';

// Profile Page
import Profile from './pages/Profile';

function App() {
  const location = useLocation();
  const hideNavbar = ['/login', '/register'].includes(location.pathname);

  return (
    <AuthProvider>
      <ConfigProvider
        locale={zhCN}
        theme={{
          token: {
            colorPrimary: '#fa8c16',
            borderRadius: 8,
          },
        }}
      >
        <div className="min-h-screen bg-gray-50">
          {!hideNavbar && <Navbar />}
          <main className={!hideNavbar ? '' : ''}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/posts/:id" element={<PostDetail />} />
              <Route path="/adopt" element={<Adopt />} />
              <Route path="/events" element={<Events />} />
              <Route path="/media" element={<Media />} />
              <Route path="/care-guides" element={<CareGuides />} />
              <Route path="/about" element={<About />} />
              <Route path="/profile" element={<Profile />} />

              {/* Protected Routes */}
              <Route
                path="/create-post"
                element={
                  <ProtectedRoute>
                    <CreatePost />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/suggestions"
                element={
                  <ProtectedRoute>
                    <Suggestions />
                  </ProtectedRoute>
                }
              />

              {/* Admin Routes */}
              <Route
                path="/admin/finance"
                element={
                  <ProtectedRoute>
                    <Finance />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/events"
                element={
                  <ProtectedRoute>
                    <AdminEvents />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/recycle"
                element={
                  <ProtectedRoute>
                    <RecycleBin />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/guides"
                element={
                  <ProtectedRoute>
                    <GuideAdmin />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/adopt-applications"
                element={
                  <ProtectedRoute>
                    <AdoptApplications />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute>
                    <UserManagement />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </main>
        </div>
      </ConfigProvider>
    </AuthProvider>
  );
}

export default App;