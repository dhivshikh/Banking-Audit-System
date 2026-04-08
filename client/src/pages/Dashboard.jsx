import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api/axios';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Wallet, ArrowRightLeft, AlertTriangle, ScrollText, ArrowUpRight, ArrowDownRight, RefreshCcw } from 'lucide-react';

const Dashboard = () => {
    const [summary, setSummary] = useState(null);
    const [chartData, setChartData] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const [sumRes, chartRes, txnRes] = await Promise.all([
                api.get('/analytics/summary'),
                api.get('/analytics/chart-data'),
                api.get('/transactions')
            ]);
            setSummary(sumRes.data);
            setChartData(chartRes.data);
            setTransactions(txnRes.data.slice(0, 5));
        } catch (err) {
            console.error('Failed to fetch dashboard data', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 30000);
        return () => clearInterval(interval);
    }, []);

    if (loading) return (
        <Layout>
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-200 border-t-blue-600"></div>
            </div>
        </Layout>
    );

    const formatCurrency = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

    const statCards = [
        {
            title: 'Total Balance',
            value: formatCurrency(summary?.totalBalance || 0),
            icon: <Wallet className="w-5 h-5 text-emerald-600" />,
            iconBg: 'bg-emerald-50',
            accent: '#16A34A',
            border: '#A7F3D0',
        },
        {
            title: "Today's Transactions",
            value: summary?.transactionsToday || 0,
            icon: <ArrowRightLeft className="w-5 h-5 text-blue-600" />,
            iconBg: 'bg-blue-50',
            accent: '#2563EB',
            border: '#BFDBFE',
        },
        {
            title: 'Active Fraud Alerts',
            value: summary?.pendingAlerts || 0,
            icon: <AlertTriangle className="w-5 h-5 text-red-600" />,
            iconBg: 'bg-red-50',
            accent: '#DC2626',
            border: '#FECACA',
            alert: summary?.pendingAlerts > 0,
        },
        {
            title: 'System Audit Logs',
            value: summary?.auditLogsCount || 0,
            icon: <ScrollText className="w-5 h-5 text-violet-600" />,
            iconBg: 'bg-violet-50',
            accent: '#7C3AED',
            border: '#DDD6FE',
        },
    ];

    return (
        <Layout>
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Dashboard Overview</h1>
                    <p className="text-slate-500 text-sm mt-0.5">Monitor real-time banking activities and security alerts.</p>
                </div>
                <button
                    onClick={fetchData}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg transition-colors"
                >
                    <RefreshCcw className="w-4 h-4" />
                    Refresh
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {statCards.map((card, idx) => (
                    <div
                        key={idx}
                        className="bg-white rounded-xl p-5 relative overflow-hidden"
                        style={{ border: `1.5px solid ${card.border}`, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}
                    >
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{card.title}</p>
                                <h3 className="text-2xl font-bold text-slate-800 mt-1.5">{card.value}</h3>
                            </div>
                            <div className={`p-2.5 rounded-xl ${card.iconBg} relative`}>
                                {card.icon}
                                {card.alert && (
                                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
                                )}
                            </div>
                        </div>
                        {/* bottom accent line */}
                        <div className="absolute bottom-0 left-0 h-0.5 w-full" style={{ background: card.accent, opacity: 0.3 }}></div>
                    </div>
                ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* Area Chart */}
                <div className="bg-white rounded-xl p-6 col-span-2 border border-slate-200" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                    <h3 className="text-sm font-semibold text-slate-700 mb-5">Transaction Volume (Last 7 Days)</h3>
                    <div className="h-[280px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData?.txnVol7Days || []} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorVol" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15}/>
                                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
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
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#fff', borderColor: '#E2E8F0', color: '#1E293B', borderRadius: 8, fontSize: 13 }}
                                    itemStyle={{ color: '#2563EB' }}
                                />
                                <Area type="monotone" dataKey="volume" stroke="#2563EB" fillOpacity={1} fill="url(#colorVol)" strokeWidth={2.5} dot={{ fill: '#2563EB', r: 3 }} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Pie Chart */}
                <div className="bg-white rounded-xl p-6 border border-slate-200" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                    <h3 className="text-sm font-semibold text-slate-700 mb-5">Transaction Distribution</h3>
                    <div className="h-[240px] w-full flex justify-center items-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={chartData?.txnTypeDist || []}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={55}
                                    outerRadius={85}
                                    paddingAngle={4}
                                    dataKey="count"
                                    nameKey="type"
                                >
                                    {(chartData?.txnTypeDist || []).map((entry, index) => {
                                        const colors = { 'deposit': '#16A34A', 'withdraw': '#DC2626', 'transfer': '#2563EB' };
                                        return <Cell key={`cell-${index}`} fill={colors[entry.type] || '#94A3B8'} />;
                                    })}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#fff', borderColor: '#E2E8F0', color: '#1E293B', borderRadius: 8, fontSize: 13 }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex justify-center gap-5 mt-2 text-xs font-medium">
                        <div className="flex items-center gap-1.5 text-slate-600"><span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>Deposit</div>
                        <div className="flex items-center gap-1.5 text-slate-600"><span className="w-2.5 h-2.5 rounded-full bg-red-600"></span>Withdraw</div>
                        <div className="flex items-center gap-1.5 text-slate-600"><span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>Transfer</div>
                    </div>
                </div>
            </div>

            {/* Live Feed */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                        <span className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                        </span>
                        <h3 className="text-sm font-semibold text-slate-700">Live Transaction Feed</h3>
                    </div>
                    <span className="text-xs text-slate-400">Auto-refreshes every 30s</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                                <th className="px-6 py-3">Type</th>
                                <th className="px-6 py-3">Customer</th>
                                <th className="px-6 py-3">Amount</th>
                                <th className="px-6 py-3">Date & Time</th>
                                <th className="px-6 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {transactions.map((txn, idx) => (
                                <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            {txn.transaction_type === 'deposit'
                                                ? <div className="p-1 bg-emerald-50 rounded"><ArrowDownRight className="w-4 h-4 text-emerald-600" /></div>
                                                : txn.transaction_type === 'withdraw'
                                                ? <div className="p-1 bg-red-50 rounded"><ArrowUpRight className="w-4 h-4 text-red-600" /></div>
                                                : <div className="p-1 bg-blue-50 rounded"><ArrowRightLeft className="w-4 h-4 text-blue-600" /></div>}
                                            <span className="capitalize text-sm text-slate-700 font-medium">{txn.transaction_type}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-slate-800">{txn.customer_name}</td>
                                    <td className={`px-6 py-4 text-sm font-bold ${txn.transaction_type === 'deposit' ? 'text-emerald-600' : 'text-slate-800'}`}>
                                        {txn.transaction_type === 'deposit' ? '+' : '-'}{formatCurrency(txn.amount)}
                                    </td>
                                    <td className="px-6 py-4 text-xs text-slate-500">{new Date(txn.created_at).toLocaleString('en-IN')}</td>
                                    <td className="px-6 py-4">
                                        {txn.is_suspicious ? (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-50 text-red-600 border border-red-200 rounded-full text-xs font-semibold">
                                                <AlertTriangle className="w-3 h-3" /> Flagged
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-semibold">
                                                ✓ Normal
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </Layout>
    );
};

export default Dashboard;
