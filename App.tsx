import React, { useState, useEffect, createContext, useMemo } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';

import Header from './components/Header.tsx';
import HomePage from './pages/HomePage.tsx';
import ListingPage from './pages/ListingPage.tsx';
import AddListingPage from './pages/AddListingPage.tsx';
import ChatPage from './pages/ChatPage.tsx';
import LoginPage from './pages/LoginPage.tsx';
import SignupPage from './pages/SignupPage.tsx';
import SettingsPage from './pages/SettingsPage.tsx';
import AdminPage from './pages/AdminPage.tsx';
import FavoritesPage from './pages/FavoritesPage.tsx';
import ProfilePage from './pages/ProfilePage.tsx';
import Spinner from './components/Spinner.tsx';

import { getUserById, toggleFavorite as apiToggleFavorite } from './services/mockApi.ts';
import type { User } from './types.ts';
import { ThemeContext, type Theme } from './contexts/ThemeContext.tsx';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // ✅ معالجة قيمة theme من localStorage
  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem('theme') as Theme) || 'light';
  });

  useEffect(() => {
    // ✅ Window → window
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    const checkUser = async () => {
      const userId = localStorage.getItem('currentUserId');
      if (userId) {
        const user = await getUserById(userId);
        setCurrentUser(user || null);
      }
      setLoading(false);
    };
    checkUser();
  }, []);

  const handleLogin = (user: User) => {
    localStorage.setItem('currentUserId', user.id);
    setCurrentUser(user);
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUserId');
    setCurrentUser(null);
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100">
        <Spinner />
      </div>
    );
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <HashRouter>
        <div className="bg-gray-100 min-h-screen text-gray-800 dark:bg-gray-900 dark:text-white">
          <Header user={currentUser} />
          <main className="container mx-auto p-4 md:p-6">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/listing/:id" element={<ListingPage />} />

              {/* Guest Routes */}
              <Route
                path="/login"
                element={!currentUser ? <LoginPage onLogin={handleLogin} /> : <Navigate to="/" />}
              />
              <Route
                path="/signup"
                element={!currentUser ? <SignupPage /> : <Navigate to="/" />}
              />

              {/* Protected User Routes */}
              <Route
                path="/add"
                element={currentUser ? <AddListingPage currentUser={currentUser} /> : <Navigate to="/login" />}
              />
              <Route
                path="/chat/:chatId"
                element={currentUser ? <ChatPage currentUser={currentUser} /> : <Navigate to="/login" />}
              />
              <Route
                path="/settings"
                element={currentUser ? <SettingsPage user={currentUser} onLogout={handleLogout} /> : <Navigate to="/login" />}
              />
              <Route
                path="/favorites"
                element={currentUser ? <FavoritesPage currentUser={currentUser} /> : <Navigate to="/login" />}
              />
              <Route
                path="/profile/:id"
                element={currentUser ? <ProfilePage currentUser={currentUser} /> : <Navigate to="/login" />}
              />

              {/* Protected Admin Route */}
              <Route
                path="/admin"
                element={currentUser?.role === 'admin' ? <AdminPage /> : <Navigate to="/" />}
              />
            </Routes>
          </main>
        </div>
      </HashRouter>
    </ThemeContext.Provider>
  );
};

export default App;