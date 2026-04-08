import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ArrowRightLeft, ScrollText, AlertTriangle, Users, BarChart3, LogOut, Building2 } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Sidebar = () => {
    const { logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const links = [
        { name: 'Dashboard', path: '/', icon: <LayoutDashboard className="w-5 h-5" /> },
        { name: 'Transactions', path: '/transactions', icon: <ArrowRightLeft className="w-5 h-5" /> },
        { name: 'Audit Logs', path: '/audit-logs', icon: <ScrollText className="w-5 h-5" /> },
        { name: 'Fraud Alerts', path: '/fraud-alerts', icon: <AlertTriangle className="w-5 h-5" /> },
        { name: 'Accounts', path: '/accounts', icon: <Users className="w-5 h-5" /> },
        { name: 'Analytics', path: '/analytics', icon: <BarChart3 className="w-5 h-5" /> },
    ];

    return (
        <div className="w-64 h-screen fixed left-0 top-0 flex flex-col" style={{ background: '#1E3A5F' }}>
            {/* Logo / Brand */}
            <div className="flex items-center px-6 py-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center mr-3" style={{ background: '#2563EB' }}>
                    <Building2 className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="text-lg font-bold text-white leading-tight tracking-wide">Apex Bank</h1>
                    <p className="text-xs" style={{ color: 'rgba(203,213,225,0.7)' }}>Audit System</p>
                </div>
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto py-5 px-3">
                <p className="text-xs font-semibold uppercase px-3 mb-3" style={{ color: 'rgba(203,213,225,0.5)', letterSpacing: '0.08em' }}>Main Menu</p>
                <nav className="space-y-1">
                    {links.map((link) => (
                        <NavLink
                            key={link.name}
                            to={link.path}
                            end={link.path === '/'}
                            className={({ isActive }) =>
                                `flex items-center px-3 py-2.5 rounded-lg transition-all duration-150 text-sm font-medium ${
                                    isActive
                                        ? 'bg-blue-500/20 text-white border border-blue-400/30'
                                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                                }`
                            }
                        >
                            {link.icon}
                            <span className="ml-3">{link.name}</span>
                        </NavLink>
                    ))}
                </nav>
            </div>

            {/* Footer / Logout */}
            <div className="p-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
                <button
                    onClick={handleLogout}
                    className="flex w-full items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-150 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                    <LogOut className="w-5 h-5" />
                    <span className="ml-3">Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
