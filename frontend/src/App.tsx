import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Login from './pages/Login';
import Layout from './components/layout/Layout';
import Cards from './pages/Cards/Cards';
import AssignCard from './pages/Cards/AssignCard';
import CardDetail from './pages/Cards/CardDetail';
import VerifyCard from './pages/Cards/VerifyCard';
import Users from './pages/Users/Users';

import './pages/Dashboard.css';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const auth = useContext(AuthContext);

  if (auth?.loading) return <div>Loading...</div>;
  if (!auth?.isAuthenticated) return <Navigate to="/login" />;

  return <>{children}</>;
};

const Dashboard: React.FC = () => {
  return (
    <div className="dashboard-container">
      <h1 className="dashboard-title">Tableau de bord</h1>
      <p>Bienvenue sur le système de gestion YOOL Card.</p>
      <div className="dashboard-card">
        <h3>Statistiques rapides</h3>
        <p>À venir...</p>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="cards" element={<Cards />} />
            <Route path="cards/new" element={<AssignCard />} />
            <Route path="cards/:id" element={<CardDetail />} />
            <Route path="verify" element={<VerifyCard />} />
            <Route path="users" element={<Users />} />
          </Route>
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;
