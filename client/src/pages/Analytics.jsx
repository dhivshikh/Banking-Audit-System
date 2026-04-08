import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api/axios';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { BarChart3, Activity, ShieldAlert, Target } from 'lucide-react';

const Analytics = () => {
    const [chartData, setChartData] = useState(null);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const [chartRes, sumRes] = await Promise.all([
                    api.get('/analytics/chart-data'),
                    api.get('/analytics/summary')
                ]);
                setChartData(chartRes.data);
                setSummary(sumRes.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchAnalytics();
    }, []);

    if (loading) return (
        <Layout>
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-200 border-t-blue-600"></div>
            </div>
        </Layout>
    );

    const fraudRate = summary && summary.transactionsToday > 0
        ? ((summary.flaggedAlertsToday / summary.transactionsToday) * 100).toFixed(2)
        : 0;

    const kpiCards = [
        { title: 'Detection Rate', value: '99.8%', icon: <Target className="w-5 h-5 text-emerald-600" />, iconBg: 'bg-emerald-50', border: '#A7F3D0' },
        { title: 'False Positive Rate', value: '1.2%', icon: <ShieldAlert className="w-5 h-5 text-orange-600" />, iconBg: 'bg-orange-50', border: '#FED7AA' },
        { title: "Today's Fraud Ratio", value: `${fraudRate}%`, icon: <Activity className="w-5 h-5 text-red-600" />, iconBg: 'bg-red-50', border: '#FECACA' },
        { title: 'Models Active', value: '4 Rules', icon: <BarChart3 className="w-5 h-5 text-blue-600" />, iconBg: 'bg-blue-50', border: '#BFDBFE' },
    ];

    const tooltipStyle = {
        contentStyle: { backgroundColor: '#fff', borderColor: '#E2E8F0', color: '#1E293B', borderRadius: 8, fontSize: 13 },
    };

    return (
        <Layout>
            {/* Header */}
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                        <div className="p-2 bg-indigo-50 rounded-lg">
                            <BarChart3 className="w-5 h-5 text-indigo-600" />
                        </div>
                        Intelligence &amp; Analytics
                    </h1>
                    <p className="text-slate-500 text-sm mt-1 ml-12">Deep insights into transaction flows, anomalies, and AI detection metrics.</p>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {kpiCards.map((card, idx) => (
                    <div
                        key={idx}
                        className="bg-white rounded-xl p-5"
                        style={{ border: `1.5px solid ${card.border}`, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}
                    >
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{card.title}</p>
                                <h3 className="text-2xl font-bold text-slate-800 mt-1.5">{card.value}</h3>
                            </div>
                            <div className={`p-2.5 rounded-xl ${card.iconBg}`}>{card.icon}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Daily Volume */}
                <div className="bg-white rounded-xl p-6 border border-slate-200" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                    <h3 className="text-sm font-semibold text-slate-700 mb-5">Daily Transaction Volume</h3>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData?.txnVol7Days || []} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorVolInd" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366F1" stopOpacity={0.15}/>
                                        <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis
                                    dataKey="date"
                                    stroke="#CBD5E1"
                                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                                    tickFormatter={(val) => new Date(val).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                                />
                                <YAxis stroke="#CBD5E1" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                                <Tooltip {...tooltipStyle} itemStyle={{ color: '#6366F1' }} />
                                <Area type="monotone" dataKey="volume" stroke="#6366F1" fillOpacity={1} fill="url(#colorVolInd)" strokeWidth={2.5} dot={{ fill: '#6366F1', r: 3 }} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Fraud by Hour */}
                <div className="bg-white rounded-xl p-6 border border-slate-200" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                    <h3 className="text-sm font-semibold text-slate-700 mb-5">Suspicious Activity Heatmap (by Hour)</h3>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData?.fraudByHour || []} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                                <XAxis dataKey="hour" stroke="#CBD5E1" tick={{ fill: '#94A3B8', fontSize: 12 }} tickFormatter={(val) => `${val}:00`} />
                                <YAxis stroke="#CBD5E1" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                                <Tooltip {...tooltipStyle} cursor={{ fill: '#F8FAFC' }} />
                                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                                    {(chartData?.fraudByHour || []).map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.hour >= 23 || entry.hour < 5 ? '#B91C1C' : '#FCA5A5'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <p className="text-xs text-slate-400 mt-3 text-center">Darker red = high-risk &quot;Midnight Hour&quot; slots (11 PM – 5 AM)</p>
                </div>
            </div>
        </Layout>
    );
};

export default Analytics;
