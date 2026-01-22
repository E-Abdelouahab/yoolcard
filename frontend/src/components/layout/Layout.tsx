import React, { useContext, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, CreditCard, Users, LogOut, Menu, X, ShieldCheck } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import './Layout.css';

const Layout: React.FC = () => {
    const auth = useContext(AuthContext);
    const navigate = useNavigate();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
    const closeSidebar = () => setIsSidebarOpen(false);

    const handleLogout = () => {
        auth?.logout();
        navigate('/login');
    };

    return (
        <div className={`layout-container ${isSidebarOpen ? 'sidebar-open' : ''}`}>
            <aside className={`sidebar ${isSidebarOpen ? 'show' : ''}`}>
                <div className="sidebar-header">
                    YOOL Admin
                </div>
                <nav className="sidebar-nav">
                    <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} end onClick={closeSidebar}>
                        <LayoutDashboard size={20} className="nav-icon" />
                        Dashboard
                    </NavLink>
                    <NavLink to="/cards" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={closeSidebar}>
                        <CreditCard size={20} className="nav-icon" />
                        Cartes
                    </NavLink>
                    <NavLink to="/verify" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={closeSidebar}>
                        <ShieldCheck size={20} className="nav-icon" />
                        Vérification
                    </NavLink>
                    <NavLink to="/users" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={closeSidebar}>
                        <Users size={20} className="nav-icon" />
                        Utilisateurs
                    </NavLink>
                </nav>
                <div className="sidebar-footer">
                    <div className="nav-item" style={{ cursor: 'pointer' }} onClick={handleLogout}>
                        <LogOut size={20} className="nav-icon" />
                        Déconnexion
                    </div>
                </div>
            </aside>

            <main className="main-content">
                <header className="header">
                    <div className="header-left">
                        <button className="menu-toggle" onClick={toggleSidebar}>
                            {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                        <h2>Administration</h2>
                    </div>
                    <div className="user-info">
                        <span>{auth?.user?.full_name}</span>
                    </div>
                </header>
                <div className="page-content">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Layout;
