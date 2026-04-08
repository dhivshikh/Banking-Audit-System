import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api/axios';
import { Download, DatabaseZap } from 'lucide-react';

const AuditLogs = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterAction, setFilterAction] = useState('ALL');

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const res = await api.get('/audit-logs');
                setLogs(res.data);
            } catch (err) {
                console.error('Failed to fetch audit logs', err);
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, []);

    const exportToCSV = () => {
        const headers = "log_id,table_name,account_id,action_type,old_value,new_value,changed_by,timestamp\n";
        const csvText = logs.map(log =>
            `${log.log_id},${log.table_name},${log.account_id},${log.action_type},"${JSON.stringify(log.old_value).replace(/"/g, '""')}","${JSON.stringify(log.new_value).replace(/"/g, '""')}",${log.changed_by},${log.timestamp}`
        ).join('\n');
        const blob = new Blob([headers + csvText], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `apex_audit_logs_${new Date().getTime()}.csv`;
        a.click();
    };

    const filteredLogs = logs.filter(log => filterAction === 'ALL' || log.action_type === filterAction);

    const getActionBadge = (action) => {
        const styles = {
            'INSERT': 'bg-emerald-50 text-emerald-700 border border-emerald-200',
            'UPDATE': 'bg-blue-50 text-blue-700 border border-blue-200',
            'DELETE': 'bg-red-50 text-red-600 border border-red-200',
        };
        return <span className={`px-2 py-0.5 rounded text-xs font-bold ${styles[action] || 'bg-slate-50 text-slate-600 border border-slate-200'}`}>{action}</span>;
    };

    return (
        <Layout>
            {/* Header */}
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                        <div className="p-2 bg-indigo-50 rounded-lg">
                            <DatabaseZap className="w-5 h-5 text-indigo-600" />
                        </div>
                        System Audit Logs
                    </h1>
                    <p className="text-slate-500 text-sm mt-1 ml-12 max-w-2xl">
                        All DML operations auto-tracked by <strong className="text-blue-700">MySQL Triggers</strong> — ensuring full data integrity and non-repudiation.
                    </p>
                </div>
                <div className="flex gap-3">
                    <select
                        className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                        value={filterAction}
                        onChange={(e) => setFilterAction(e.target.value)}
                    >
                        <option value="ALL">All Actions</option>
                        <option value="INSERT">INSERT</option>
                        <option value="UPDATE">UPDATE</option>
                        <option value="DELETE">DELETE</option>
                    </select>
                    <button
                        onClick={exportToCSV}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white rounded-lg transition-all active:scale-95"
                        style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', boxShadow: '0 4px 12px rgba(37,99,235,0.25)' }}
                    >
                        <Download className="w-4 h-4" />
                        Export CSV
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Log ID</th>
                                <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Timestamp</th>
                                <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Action</th>
                                <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Table | Account</th>
                                <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide max-w-[180px]">Old Value</th>
                                <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide max-w-[180px]">New Value</th>
                                <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Source</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="7" className="text-center py-12 text-slate-400">Loading secure logs...</td></tr>
                            ) : filteredLogs.map((log) => (
                                <tr key={log.log_id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-5 py-4 text-slate-400 font-mono text-xs">#{log.log_id}</td>
                                    <td className="px-5 py-4 text-slate-600 text-xs">{new Date(log.timestamp).toLocaleString('en-IN')}</td>
                                    <td className="px-5 py-4">{getActionBadge(log.action_type)}</td>
                                    <td className="px-5 py-4">
                                        <span className="font-semibold text-blue-600">{log.table_name}</span>
                                        <br />
                                        <span className="text-xs text-slate-400">Acc {log.account_id}</span>
                                    </td>
                                    <td className="px-5 py-4">
                                        <pre className="text-xs font-mono text-slate-400 truncate max-w-[160px]" title={JSON.stringify(log.old_value)}>{JSON.stringify(log.old_value) || 'NULL'}</pre>
                                    </td>
                                    <td className="px-5 py-4">
                                        <pre className="text-xs font-mono text-slate-400 truncate max-w-[160px]" title={JSON.stringify(log.new_value)}>{JSON.stringify(log.new_value) || 'NULL'}</pre>
                                    </td>
                                    <td className="px-5 py-4">
                                        <span className="inline-flex items-center gap-1 text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-1 rounded">
                                            <DatabaseZap className="w-3 h-3" /> Trigger
                                        </span>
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

export default AuditLogs;
