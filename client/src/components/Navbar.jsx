import React, { useContext, useState, useRef, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Bell, X, ShieldAlert, ArrowRightLeft, AlertTriangle } from 'lucide-react';

// Static sample notifications — replace with API call if needed
const SAMPLE_NOTIFICATIONS = [
    { id: 1, icon: <ShieldAlert className="w-4 h-4 text-red-500" />, title: 'High-severity fraud alert', desc: 'Txn #00000025 flagged for rapid transfers', time: '2m ago', unread: true },
    { id: 2, icon: <AlertTriangle className="w-4 h-4 text-orange-500" />, title: 'Suspicious transaction', desc: 'Unusual hour activity on ACC-000003', time: '18m ago', unread: true },
    { id: 3, icon: <ArrowRightLeft className="w-4 h-4 text-blue-500" />, title: 'Large transfer processed', desc: '₹1,50,00,000 transfer completed', time: '1h ago', unread: false },
];

const Navbar = () => {
    const { user } = useContext(AuthContext);
    const [bellOpen, setBellOpen] = useState(false);
    const [notifications, setNotifications] = useState(SAMPLE_NOTIFICATIONS);
    const bellRef = useRef(null);

    const unreadCount = notifications.filter(n => n.unread).length;

    // Close dropdown on outside click
    useEffect(() => {
        const handleClick = (e) => {
            if (bellRef.current && !bellRef.current.contains(e.target)) {
                setBellOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const markAllRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
    };

    const dismiss = (id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    return (
        <div
            className="h-16 bg-white border-b border-border flex items-center justify-end px-6 sticky top-0 z-50"
            style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}
        >
            <div className="flex items-center gap-4">
                {/* Notification Bell */}
                <div className="relative" ref={bellRef}>
                    <button
                        onClick={() => setBellOpen(prev => !prev)}
                        className="relative w-9 h-9 flex items-center justify-center rounded-full bg-slate-100 hover:bg-blue-50 transition-colors"
                    >
                        <Bell className="w-[18px] h-[18px] text-slate-500" />
                        {unreadCount > 0 && (
                            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        )}
                    </button>

                    {/* Dropdown */}
                    {bellOpen && (
                        <div
                            className="absolute right-0 top-11 w-80 bg-white rounded-xl border border-slate-200 z-50 overflow-hidden"
                            style={{ boxShadow: '0 8px 30px rgba(0,0,0,0.12)' }}
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-semibold text-slate-800">Notifications</span>
                                    {unreadCount > 0 && (
                                        <span className="px-1.5 py-0.5 bg-red-50 text-red-600 border border-red-200 rounded-full text-[10px] font-bold">{unreadCount}</span>
                                    )}
                                </div>
                                {unreadCount > 0 && (
                                    <button onClick={markAllRead} className="text-[11px] text-blue-600 hover:underline font-medium">
                                        Mark all read
                                    </button>
                                )}
                            </div>

                            {/* Notification items */}
                            {notifications.length === 0 ? (
                                <div className="py-10 text-center text-slate-400 text-sm">
                                    No notifications
                                </div>
                            ) : (
                                <ul className="divide-y divide-slate-50 max-h-72 overflow-y-auto">
                                    {notifications.map(n => (
                                        <li
                                            key={n.id}
                                            className={`flex items-start gap-3 px-4 py-3 transition-colors ${n.unread ? 'bg-blue-50/50' : 'bg-white'}`}
                                        >
                                            <div className="mt-0.5 p-1.5 rounded-lg bg-slate-100 flex-shrink-0">{n.icon}</div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-semibold text-slate-800 leading-tight">{n.title}</p>
                                                <p className="text-[11px] text-slate-500 mt-0.5 truncate">{n.desc}</p>
                                                <p className="text-[10px] text-slate-400 mt-1">{n.time}</p>
                                            </div>
                                            <button
                                                onClick={() => dismiss(n.id)}
                                                className="text-slate-300 hover:text-slate-500 transition-colors flex-shrink-0 mt-0.5"
                                            >
                                                <X className="w-3.5 h-3.5" />
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}
                </div>

                {/* User Avatar */}
                <div className="flex items-center gap-3 pl-3 pr-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white"
                        style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)' }}
                    >
                        {user?.username?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="flex flex-col leading-tight">
                        <span className="text-sm font-semibold text-slate-800">{user?.username || 'User'}</span>
                        <span className="text-[11px] text-blue-600 font-medium capitalize">{user?.role || 'Viewer'}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Navbar;
