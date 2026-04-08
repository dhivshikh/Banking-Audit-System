import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api/axios';
import { ArrowDownRight, ArrowUpRight, ArrowRightLeft, AlertTriangle, PlusCircle, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';

const Transactions = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    
    const [formAccount, setFormAccount] = useState('');
    const [formType, setFormType] = useState('deposit');
    const [formAmount, setFormAmount] = useState('');
    const [formRecipient, setFormRecipient] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const fetchTxns = async () => {
            try {
                const res = await api.get('/transactions');
                setTransactions(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchTxns();
    }, []);

    const formatCurrency = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

    const filteredTxns = transactions.filter(txn =>
        (txn.customer_name && txn.customer_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (txn.transaction_id && txn.transaction_id.toString().includes(searchTerm))
    );

    const handleCreateTransaction = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload = {
                account_id: parseInt(formAccount),
                amount: parseFloat(formAmount),
                transaction_type: formType,
                device_info: 'User Dashboard',
                ip_address: '127.0.0.1'
            };
            if (formType === 'transfer') payload.recipient_account_id = parseInt(formRecipient);
            const res = await api.post('/transactions', payload);
            toast.success('Transaction processed successfully!');
            if (res.data.fraudResult?.isSuspicious) {
                toast.error(`Transaction Flagged! Reason: ${res.data.fraudResult.reasons.join(', ')}`, { duration: 6000 });
            }
            const fetchRes = await api.get('/transactions');
            setTransactions(fetchRes.data);
            setIsMenuOpen(false);
            setFormAccount(''); setFormAmount(''); setFormRecipient('');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to create transaction');
        } finally {
            setSubmitting(false);
        }
    };

    const inputClass = "w-full bg-white text-slate-800 border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all";

    return (
        <Layout>
            {/* Header */}
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                        <div className="p-2 bg-blue-50 rounded-lg">
                            <ArrowRightLeft className="w-5 h-5 text-blue-600" />
                        </div>
                        Live Transactions Ledger
                    </h1>
                    <p className="text-slate-500 text-sm mt-1 ml-12">End-to-end view of all deposits, withdrawals, and transfers.</p>
                </div>
                <div className="flex gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search by name or ID..."
                            className="bg-white border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all w-56"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={() => setIsMenuOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white rounded-lg transition-all active:scale-95"
                        style={{ background: 'linear-gradient(135deg, #16A34A, #15803D)', boxShadow: '0 4px 12px rgba(22,163,74,0.25)' }}
                    >
                        <PlusCircle className="w-4 h-4" />
                        New Transaction
                    </button>
                </div>
            </div>

            {/* Modal */}
            {isMenuOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                            <h2 className="text-base font-bold text-slate-800">Create New Transaction</h2>
                            <button onClick={() => setIsMenuOpen(false)} className="text-slate-400 hover:text-slate-700 transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleCreateTransaction} className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Account ID</label>
                                    <input required type="number" min="1" value={formAccount} onChange={(e) => setFormAccount(e.target.value)} className={inputClass} placeholder="e.g. 1" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Type</label>
                                    <select value={formType} onChange={(e) => setFormType(e.target.value)} className={inputClass}>
                                        <option value="deposit">Deposit</option>
                                        <option value="withdraw">Withdraw</option>
                                        <option value="transfer">Transfer</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Amount (₹)</label>
                                <input required type="number" min="1" step="0.01" value={formAmount} onChange={(e) => setFormAmount(e.target.value)} className={inputClass} placeholder="₹5,000" />
                            </div>
                            {formType === 'transfer' && (
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Recipient Account ID</label>
                                    <input required type="number" min="1" value={formRecipient} onChange={(e) => setFormRecipient(e.target.value)} className={inputClass} placeholder="e.g. 2" />
                                </div>
                            )}
                            <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                                <button type="button" onClick={() => setIsMenuOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg transition-colors">Cancel</button>
                                <button type="submit" disabled={submitting}
                                    className="px-5 py-2 text-sm text-white font-semibold rounded-lg transition-all active:scale-95 disabled:opacity-50"
                                    style={{ background: 'linear-gradient(135deg, #16A34A, #15803D)' }}
                                >
                                    {submitting ? 'Processing...' : 'Execute Transaction'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Table */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">TXN Ref</th>
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Date & Time</th>
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Customer</th>
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Type</th>
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide text-right">Amount</th>
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="6" className="text-center py-10 text-slate-400">Loading records...</td></tr>
                            ) : filteredTxns.length === 0 ? (
                                <tr><td colSpan="6" className="text-center py-10 text-slate-400">No matching records found.</td></tr>
                            ) : filteredTxns.map((txn) => (
                                <tr key={txn.transaction_id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4 text-slate-400 font-mono text-xs">#{txn.transaction_id.toString().padStart(8, '0')}</td>
                                    <td className="px-6 py-4 text-slate-600 text-xs">{new Date(txn.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-slate-800">{txn.customer_name}</div>
                                        <div className="text-xs text-slate-400">Acc: {txn.account_id}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-1.5">
                                            {txn.transaction_type === 'deposit'
                                                ? <div className="p-1 bg-emerald-50 rounded"><ArrowDownRight className="w-3.5 h-3.5 text-emerald-600" /></div>
                                                : txn.transaction_type === 'withdraw'
                                                ? <div className="p-1 bg-red-50 rounded"><ArrowUpRight className="w-3.5 h-3.5 text-red-600" /></div>
                                                : <div className="p-1 bg-blue-50 rounded"><ArrowRightLeft className="w-3.5 h-3.5 text-blue-600" /></div>}
                                            <span className="capitalize text-slate-700">{txn.transaction_type}</span>
                                        </div>
                                    </td>
                                    <td className={`px-6 py-4 text-right font-bold ${txn.transaction_type === 'deposit' ? 'text-emerald-600' : 'text-slate-800'}`}>
                                        {txn.transaction_type === 'deposit' ? '+' : '-'}{formatCurrency(txn.amount)}
                                    </td>
                                    <td className="px-6 py-4 text-center">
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

export default Transactions;
