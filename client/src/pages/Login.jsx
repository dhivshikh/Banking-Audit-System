import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Building2, Lock, Mail, AlertCircle, ShieldCheck } from 'lucide-react';

const Login = () => {
    const { login } = useContext(AuthContext);
    const [email, setEmail] = useState('admin@securebank.com');
    const [password, setPassword] = useState('admin123');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        const res = await login(email, password);
        if (res.success) {
            navigate('/');
        } else {
            setError(res.error);
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #F0F4F8 60%, #E2E8F0 100%)' }}>
            {/* Left branding panel */}
            <div
                className="hidden lg:flex flex-col justify-between w-2/5 p-12 text-white relative overflow-hidden"
                style={{ background: 'linear-gradient(160deg, #1E3A5F 0%, #1D4ED8 100%)' }}
            >
                {/* Decorative circles */}
                <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full opacity-10" style={{ background: '#60A5FA' }}></div>
                <div className="absolute bottom-10 -right-16 w-64 h-64 rounded-full opacity-10" style={{ background: '#93C5FD' }}></div>

                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-16">
                        <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center">
                            <Building2 className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-2xl font-bold tracking-wide">Apex Bank</span>
                    </div>
                    <h1 className="text-4xl font-bold leading-snug mb-4">
                        Secure Banking<br />Audit Portal
                    </h1>
                    <p className="text-blue-100 text-base leading-relaxed max-w-xs">
                        Real-time transaction monitoring, fraud detection, and comprehensive audit logging for banking operations.
                    </p>
                </div>

                <div className="relative z-10 space-y-4">
                    {[
                        { icon: <ShieldCheck className="w-4 h-4" />, text: 'Trigger-based Audit Logging' },
                        { icon: <ShieldCheck className="w-4 h-4" />, text: 'AI-Powered Fraud Detection' },
                        { icon: <ShieldCheck className="w-4 h-4" />, text: 'Real-time Activity Monitoring' },
                    ].map((item, i) => (
                        <div key={i} className="flex items-center gap-3 text-sm text-blue-100">
                            <span className="text-blue-300">{item.icon}</span>
                            {item.text}
                        </div>
                    ))}
                </div>
            </div>

            {/* Right login panel */}
            <div className="flex-1 flex items-center justify-center p-8">
                <div className="w-full max-w-md">
                    {/* Mobile logo */}
                    <div className="lg:hidden flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#2563EB' }}>
                            <Building2 className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xl font-bold text-slate-800">Apex Bank</span>
                    </div>

                    <h2 className="text-2xl font-bold text-slate-800 mb-1">Welcome back</h2>
                    <p className="text-slate-500 text-sm mb-8">Sign in to your audit portal account</p>

                    {error && (
                        <div className="flex items-center gap-2 p-3 mb-6 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
                            <AlertCircle className="w-4 h-4 flex-shrink-0" />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                                <input
                                    type="email"
                                    className="w-full bg-white text-slate-800 border border-slate-200 rounded-lg py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all placeholder-slate-400"
                                    placeholder="you@apexbank.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                                <input
                                    type="password"
                                    className="w-full bg-white text-slate-800 border border-slate-200 rounded-lg py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all placeholder-slate-400"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full text-white font-semibold py-2.5 rounded-lg transition-all active:scale-95 flex items-center justify-center gap-2 text-sm"
                            style={{ background: loading ? '#93C5FD' : 'linear-gradient(135deg, #2563EB, #1D4ED8)', cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 14px rgba(37,99,235,0.35)' }}
                        >
                            {loading ? (
                                <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin"></span>
                            ) : (
                                <>
                                    <Lock className="w-4 h-4" />
                                    Sign In Securely
                                </>
                            )}
                        </button>
                    </form>

                    {/* Demo credentials */}
                    <div className="mt-8 p-4 bg-slate-50 border border-slate-200 rounded-lg">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Demo Credentials</p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => { setEmail('admin@securebank.com'); setPassword('admin123'); }}
                                className="flex-1 py-2 px-3 text-xs font-medium rounded-lg border border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors"
                            >
                                Admin
                            </button>
                            <button
                                onClick={() => { setEmail('analyst@securebank.com'); setPassword('analyst123'); }}
                                className="flex-1 py-2 px-3 text-xs font-medium rounded-lg border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 transition-colors"
                            >
                                Analyst
                            </button>
                        </div>
                    </div>


                </div>
            </div>
        </div>
    );
};

export default Login;
