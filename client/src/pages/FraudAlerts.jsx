import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api/axios';
import { AlertCircle, ShieldCheck, ShieldAlert, FileSearch } from 'lucide-react';

const FraudAlerts = () => {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchAlerts = async () => {
        try {
            const res = await api.get('/fraud-alerts');
            setAlerts(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchAlerts(); }, []);

    const updateStatus = async (id, status) => {
        try {
            await api.put(`/fraud-alerts/${id}`, { status });
            fetchAlerts();
        } catch (err) {
            console.error('Failed to update alert status', err);
        }
    };

    const getSeverityBadge = (severity) => {
        const styles = {
            'high': 'bg-red-50 text-red-600 border border-red-200',
            'medium': 'bg-orange-50 text-orange-600 border border-orange-200',
            'low': 'bg-yellow-50 text-yellow-700 border border-yellow-200',
        };
        return <span className={`px-2.5 py-1 text-xs font-bold uppercase rounded-full ${styles[severity] || styles.low}`}>{severity} Risk</span>;
    };

    const formatCurrency = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

    return (
        <Layout>
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                        <div className="p-2 bg-red-50 rounded-lg">
                            <ShieldAlert className="w-5 h-5 text-red-600" />
                        </div>
                        AI Fraud Detection Center
                    </h1>
                    <p className="text-slate-500 text-sm mt-1 ml-12">Manage and resolve automatically flagged suspicious transactions.</p>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
                <div className="bg-white rounded-xl p-5 border border-red-100 flex items-center gap-4" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                    <div className="p-3 bg-red-50 rounded-xl"><AlertCircle className="w-6 h-6 text-red-600" /></div>
                    <div>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Open Alerts</p>
                        <h3 className="text-2xl font-bold text-slate-800">{alerts.filter(a => a.status === 'open').length}</h3>
                    </div>
                </div>
                <div className="bg-white rounded-xl p-5 border border-emerald-100 flex items-center gap-4" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                    <div className="p-3 bg-emerald-50 rounded-xl"><ShieldCheck className="w-6 h-6 text-emerald-600" /></div>
                    <div>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Resolved</p>
                        <h3 className="text-2xl font-bold text-slate-800">{alerts.filter(a => a.status === 'resolved' || a.status === 'false_alarm').length}</h3>
                    </div>
                </div>
                <div className="bg-white rounded-xl p-5 border border-orange-100 flex items-center gap-4" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                    <div className="p-3 bg-orange-50 rounded-xl"><ShieldAlert className="w-6 h-6 text-orange-600" /></div>
                    <div>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">High Severity</p>
                        <h3 className="text-2xl font-bold text-slate-800">{alerts.filter(a => a.severity === 'high' && a.status === 'open').length}</h3>
                    </div>
                </div>
            </div>

            {/* Alert Cards */}
            <div className="grid grid-cols-1 gap-5">
                {loading ? (
                    <div className="text-center text-slate-400 py-12">Loading alerts analysis...</div>
                ) : alerts.length === 0 ? (
                    <div className="text-center text-slate-400 py-12">No fraud alerts detected.</div>
                ) : alerts.map(alert => (
                    <div
                        key={alert.flag_id}
                        className={`bg-white rounded-xl p-6 border transition-all hover:-translate-y-0.5 ${
                            alert.status === 'open' ? 'border-red-200 shadow-sm shadow-red-50' : 'border-slate-100 opacity-60'
                        }`}
                        style={{ boxShadow: alert.status === 'open' ? '0 4px 16px rgba(220,38,38,0.08)' : undefined }}
                    >
                        <div className="flex justify-between items-start flex-wrap gap-4">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-3">
                                    {getSeverityBadge(alert.severity)}
                                    <span className="text-xs text-slate-400 uppercase tracking-wide font-semibold">Flag #{alert.flag_id}</span>
                                    <span className="text-xs text-slate-400 font-mono">Txn #{alert.transaction_id}</span>
                                </div>
                                <h3 className="text-base font-bold text-slate-800">
                                    Rule: <span className="text-blue-700 font-mono">{alert.reason}</span>
                                </h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
                                    {[
                                        { label: 'Customer', value: alert.customer_name, cls: 'text-slate-800' },
                                        { label: 'Amount', value: formatCurrency(alert.amount), cls: 'text-red-600 font-bold' },
                                        { label: 'Date & Time', value: new Date(alert.flagged_at).toLocaleString(), cls: 'text-slate-600 text-sm' },
                                        { label: 'Status', value: alert.status.replace('_', ' '), cls: alert.status === 'open' ? 'text-orange-600 font-bold capitalize' : 'text-emerald-600 font-bold capitalize' },
                                    ].map((item, i) => (
                                        <div key={i} className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                                            <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">{item.label}</p>
                                            <p className={`font-medium ${item.cls}`}>{item.value}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {alert.status === 'open' && (
                                <div className="flex flex-col gap-2 w-full md:w-auto mt-4 md:mt-0">
                                    <button
                                        onClick={() => updateStatus(alert.flag_id, 'false_alarm')}
                                        className="flex items-center justify-center gap-2 px-5 py-2 text-sm font-semibold text-white rounded-lg transition-all active:scale-95"
                                        style={{ background: 'linear-gradient(135deg, #16A34A, #15803D)' }}
                                    >
                                        <ShieldCheck className="w-4 h-4" /> Mark Safe
                                    </button>
                                    <button className="flex items-center justify-center gap-2 px-5 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-all active:scale-95">
                                        <FileSearch className="w-4 h-4" /> Investigate
                                    </button>
                                    <button
                                        onClick={() => updateStatus(alert.flag_id, 'resolved')}
                                        className="flex items-center justify-center gap-2 px-5 py-2 text-sm font-semibold text-white rounded-lg transition-all active:scale-95"
                                        style={{ background: 'linear-gradient(135deg, #DC2626, #B91C1C)' }}
                                    >
                                        <AlertCircle className="w-4 h-4" /> Block Account
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </Layout>
    );
};

export default FraudAlerts;
