import React, { useState, useEffect, useRef } from 'react';
import Layout from '../components/Layout';
import api from '../api/axios';
import {
    Users, Lock, Activity, ShieldOff, X, ArrowDownCircle,
    ArrowUpCircle, ArrowRightCircle, AlertTriangle, CreditCard,
    Wallet, Clock, CheckCircle, XCircle, Loader2
} from 'lucide-react';

/* ─────────────────────  helpers  ───────────────────── */
const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount ?? 0);

const formatDate = (dt) =>
    dt ? new Date(dt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—';

const accountCode = (id) => `ACC-${String(id).padStart(6, '0')}`;

const TxnIcon = ({ type }) => {
    if (type === 'deposit')  return <ArrowDownCircle  className="w-4 h-4 text-emerald-600" />;
    if (type === 'withdraw') return <ArrowUpCircle    className="w-4 h-4 text-red-600" />;
    return                          <ArrowRightCircle className="w-4 h-4 text-blue-600" />;
};

const StatusBadge = ({ status }) => {
    const map = {
        success: { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: <CheckCircle className="w-3 h-3 mr-1" /> },
        pending: { cls: 'bg-yellow-50 text-yellow-700 border-yellow-200',   icon: <Clock        className="w-3 h-3 mr-1" /> },
        failed:  { cls: 'bg-red-50    text-red-600    border-red-200',       icon: <XCircle      className="w-3 h-3 mr-1" /> },
    };
    const s = map[status] ?? map.pending;
    return (
        <span className={`inline-flex items-center text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full border ${s.cls}`}>
            {s.icon}{status}
        </span>
    );
};

/* ─────────────────────  History Modal  ───────────────────── */
const HistoryModal = ({ account, onClose }) => {
    const [data,    setData]    = useState(null);
    const [loading, setLoading] = useState(true);
    const [error,   setError]   = useState(null);
    const backdropRef = useRef(null);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError(null);
        api.get(`/accounts/${account.account_id}/history`)
            .then(res => { if (!cancelled) setData(res.data); })
            .catch(err => { if (!cancelled) setError(err.response?.data?.error ?? 'Failed to load history.'); })
            .finally(()  => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, [account.account_id]);

    const handleBackdropClick = (e) => {
        if (e.target === backdropRef.current) onClose();
    };

    useEffect(() => {
        const handler = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [onClose]);

    return (
        <div
            ref={backdropRef}
            onClick={handleBackdropClick}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(30,58,95,0.45)', backdropFilter: 'blur(6px)' }}
        >
            <div
                className="relative w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden bg-white border border-slate-200"
                style={{ maxHeight: '90vh' }}
            >
                {/* Header */}
                <div className="flex items-start justify-between px-6 py-4 border-b border-slate-100">
                    <div>
                        <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                            <Activity className="w-4.5 h-4.5 text-blue-600" />
                            Transaction History
                        </h2>
                        <p className="text-sm text-slate-500 mt-0.5">{account.customer_name}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Account summary strip */}
                <div className="grid grid-cols-3 border-b border-slate-100 bg-slate-50">
                    <div className="p-4 flex flex-col gap-1 border-r border-slate-100">
                        <span className="text-[10px] uppercase tracking-widest text-slate-400 flex items-center gap-1">
                            <CreditCard className="w-3 h-3" /> Account No.
                        </span>
                        <span className="font-mono text-sm font-bold text-blue-700">
                            {accountCode(account.account_id)}
                        </span>
                    </div>
                    <div className="p-4 flex flex-col gap-1 border-r border-slate-100">
                        <span className="text-[10px] uppercase tracking-widest text-slate-400 flex items-center gap-1">
                            <Wallet className="w-3 h-3" /> Balance
                        </span>
                        <span className="font-bold text-emerald-600 text-sm">
                            {formatCurrency(data?.account?.balance ?? account.balance)}
                        </span>
                    </div>
                    <div className="p-4 flex flex-col gap-1">
                        <span className="text-[10px] uppercase tracking-widest text-slate-400">Type</span>
                        <span className="text-sm capitalize text-blue-700 font-semibold">
                            {account.account_type}
                        </span>
                    </div>
                </div>

                {/* Body */}
                <div className="overflow-y-auto" style={{ maxHeight: 'calc(90vh - 230px)' }}>
                    {loading && (
                        <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                            <Loader2 className="w-7 h-7 animate-spin mb-3 text-blue-500" />
                            <p className="text-sm">Loading transactions…</p>
                        </div>
                    )}

                    {error && (
                        <div className="flex flex-col items-center justify-center py-16 text-red-500">
                            <XCircle className="w-7 h-7 mb-3" />
                            <p className="text-sm">{error}</p>
                        </div>
                    )}

                    {!loading && !error && data?.transactions?.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                            <Clock className="w-7 h-7 mb-3" />
                            <p className="text-sm">No transactions found for this account.</p>
                        </div>
                    )}

                    {!loading && !error && data?.transactions?.length > 0 && (
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50 sticky top-0">
                                    <th className="text-left px-5 py-3 text-[11px] uppercase tracking-wider text-slate-400">Type</th>
                                    <th className="text-right px-5 py-3 text-[11px] uppercase tracking-wider text-slate-400">Amount</th>
                                    <th className="text-center px-5 py-3 text-[11px] uppercase tracking-wider text-slate-400">Status</th>
                                    <th className="text-center px-5 py-3 text-[11px] uppercase tracking-wider text-slate-400">Flag</th>
                                    <th className="text-right px-5 py-3 text-[11px] uppercase tracking-wider text-slate-400">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {data.transactions.map((txn) => (
                                    <tr key={txn.transaction_id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-5 py-3">
                                            <div className="flex items-center gap-2">
                                                <TxnIcon type={txn.transaction_type} />
                                                <span className="capitalize font-medium text-slate-700">{txn.transaction_type}</span>
                                                {txn.recipient_account_id && (
                                                    <span className="text-[10px] text-slate-400">→ {accountCode(txn.recipient_account_id)}</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-5 py-3 text-right font-mono font-semibold">
                                            <span className={txn.transaction_type === 'deposit' ? 'text-emerald-600' : 'text-red-600'}>
                                                {txn.transaction_type === 'deposit' ? '+' : '-'}{formatCurrency(txn.amount)}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 text-center">
                                            <StatusBadge status={txn.status} />
                                        </td>
                                        <td className="px-5 py-3 text-center">
                                            {(txn.is_suspicious === 1 || txn.is_suspicious === true) ? (
                                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-orange-600 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-full">
                                                    <AlertTriangle className="w-3 h-3" /> Flagged
                                                </span>
                                            ) : (
                                                <span className="text-slate-300 text-[10px]">—</span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3 text-right text-slate-400 text-xs">{formatDate(txn.created_at)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Footer */}
                {!loading && !error && data && (
                    <div className="px-6 py-3 border-t border-slate-100 text-xs text-slate-400 text-right bg-slate-50">
                        {data.transactions.length} transaction{data.transactions.length !== 1 ? 's' : ''} shown (latest 50)
                    </div>
                )}
            </div>
        </div>
    );
};

/* ─────────────────────  Main Page  ───────────────────── */
const Accounts = () => {
    const [accounts, setAccounts]        = useState([]);
    const [loading,  setLoading]         = useState(true);
    const [selectedAccount, setSelected] = useState(null);

    const fetchAccounts = async () => {
        try {
            const res = await api.get('/accounts');
            setAccounts(res.data);
        } catch (err) {
            console.error('Failed to fetch accounts', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchAccounts(); }, []);

    const blockAccount = async (id) => {
        try {
            await api.put(`/accounts/${id}/block`);
            fetchAccounts();
        } catch {
            alert('Error blocking account. Ensure you have admin privileges.');
        }
    };

    return (
        <Layout>
            {/* Page header */}
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                        <div className="p-2 bg-blue-50 rounded-lg">
                            <Users className="w-5 h-5 text-blue-600" />
                        </div>
                        Customer Accounts Directory
                    </h1>
                    <p className="text-slate-500 text-sm mt-1 ml-12">Manage customer accounts and global financial statuses.</p>
                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {loading ? (
                    <div className="text-center col-span-full py-12 text-slate-400">Loading account records…</div>
                ) : accounts.length === 0 ? (
                    <div className="text-center col-span-full py-12 text-slate-400">No accounts found.</div>
                ) : accounts.map((account) => (
                    <div
                        key={account.account_id}
                        className={`bg-white rounded-xl p-5 relative overflow-hidden transition-all hover:-translate-y-0.5 ${
                            account.status === 'blocked'
                                ? 'border border-red-200'
                                : 'border border-slate-200'
                        }`}
                        style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}
                    >
                        {/* Blocked banner */}
                        {account.status === 'blocked' && (
                            <div className="absolute top-0 right-0 bg-red-600 text-white text-[9px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-widest flex items-center gap-1">
                                <Lock className="w-2.5 h-2.5" /> Blocked
                            </div>
                        )}

                        {/* Avatar + name */}
                        <div className="flex items-center gap-3 mb-4">
                            <div
                                className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                                style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)' }}
                            >
                                {account.customer_name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-800 leading-tight">{account.customer_name}</h3>
                                <p className="text-[11px] font-mono text-slate-400">{accountCode(account.account_id)}</p>
                            </div>
                        </div>

                        {/* Info rows */}
                        <div className="space-y-2 mb-5">
                            <div className="flex justify-between items-center bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                                <p className="text-xs text-slate-400">Balance</p>
                                <p className="font-bold text-slate-800 text-sm">{formatCurrency(account.balance)}</p>
                            </div>
                            <div className="flex justify-between items-center bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                                <p className="text-xs text-slate-400">Type</p>
                                <p className="text-xs text-blue-700 capitalize font-semibold">{account.account_type}</p>
                            </div>
                            <div className="flex justify-between items-center bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                                <p className="text-xs text-slate-400">Joined</p>
                                <p className="text-xs text-slate-500">{new Date(account.created_at).toLocaleDateString()}</p>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 pt-4 border-t border-slate-100">
                            <button
                                onClick={() => setSelected(account)}
                                className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-blue-700 bg-blue-50 rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors"
                            >
                                <Activity className="w-3.5 h-3.5" />
                                History
                            </button>
                            {account.status !== 'blocked' && (
                                <button
                                    onClick={() => blockAccount(account.account_id)}
                                    className="flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg border border-red-200 transition-colors"
                                    title="Block Account"
                                >
                                    <ShieldOff className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* History Modal */}
            {selectedAccount && (
                <HistoryModal
                    account={selectedAccount}
                    onClose={() => setSelected(null)}
                />
            )}
        </Layout>
    );
};

export default Accounts;
