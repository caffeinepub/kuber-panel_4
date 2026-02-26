import { useState, useEffect, useRef } from 'react';
import {
  Users, Building2, Activity, Settings, Key, CheckCircle, XCircle,
  RefreshCw, TrendingUp, Gamepad2, Landmark, BarChart3, ArrowUpCircle,
  Copy, AlertCircle, Clock, UserCheck, UserX, Shield
} from 'lucide-react';
import { SiTelegram, SiWhatsapp } from 'react-icons/si';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import BrandedHeader from '../components/BrandedHeader';
import {
  getRegisteredUsers,
  updateUserActivation,
  getBankAccounts,
  updateBankAccountStatus,
  getActivationCodes,
  generateActivationCode,
  getSupportContacts,
  saveSupportContacts,
  getWithdrawals,
  updateWithdrawalStatus,
  getPendingActivations,
  confirmUserActivation,
  type SupportContactLocal,
  type RegisteredUser,
} from '../lib/auth';

// ── AI simulation helpers ──────────────────────────────────────────────────
function randomAmount(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomName() {
  const names = [
    'Rahul S.', 'Priya M.', 'Amit K.', 'Sunita R.',
    'Vikram P.', 'Neha G.', 'Rajesh T.', 'Kavita B.',
    'Deepak J.', 'Anita V.',
  ];
  return names[Math.floor(Math.random() * names.length)];
}

interface AITransaction {
  id: string;
  name: string;
  type: 'credit' | 'debit';
  amount: number;
  commission: number;
  fundingPercent: number;
  fund: string;
  time: string;
  date: string;
}

interface AIWithdrawalEntry {
  id: string;
  amount: number;
  method: string;
  time: string;
  date: string;
  status: string;
}

const FUND_RATES: Record<string, number> = {
  Gaming: 15,
  Stock: 30,
  Political: 30,
  Mixed: 25,
};

const statusConfig: Record<string, { icon: React.ReactNode; color: string; bg: string; label: string }> = {
  pending: {
    icon: <Clock size={14} />,
    color: 'text-yellow-400',
    bg: 'bg-yellow-900/30 border-yellow-500/30',
    label: 'Pending',
  },
  approved: {
    icon: <CheckCircle size={14} />,
    color: 'text-green-400',
    bg: 'bg-green-900/30 border-green-500/30',
    label: 'Approved',
  },
  rejected: {
    icon: <XCircle size={14} />,
    color: 'text-red-400',
    bg: 'bg-red-900/30 border-red-500/30',
    label: 'Rejected',
  },
};

function formatDateTime(ts: number): string {
  return new Date(ts).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('users');

  // ── Data state ─────────────────────────────────────────────────────────
  const [users, setUsers] = useState<RegisteredUser[]>([]);
  const [pendingActivations, setPendingActivations] = useState<RegisteredUser[]>([]);
  const [activationCodes, setActivationCodes] = useState(getActivationCodes());
  const [bankAccounts, setBankAccounts] = useState(getBankAccounts());
  const [withdrawals, setWithdrawals] = useState(getWithdrawals());
  const [contacts, setContacts] = useState<SupportContactLocal[]>(getSupportContacts());

  // Code generation per user
  const [selectedUserEmail, setSelectedUserEmail] = useState('');
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [confirmingEmail, setConfirmingEmail] = useState<string | null>(null);
  const [confirmSuccess, setConfirmSuccess] = useState<string | null>(null);

  // Support contact form
  const [telegramValue, setTelegramValue] = useState(
    contacts.find(c => c.type === 'telegram')?.value || 'https://t.me/kuberpanelgroup'
  );
  const [whatsappValue, setWhatsappValue] = useState(
    contacts.find(c => c.type === 'whatsapp')?.value || ''
  );
  const [contactsSaved, setContactsSaved] = useState(false);

  // ── AI Fund Activity ────────────────────────────────────────────────────
  const [selectedFund, setSelectedFund] = useState<string | null>(null);
  const [aiTransactions, setAiTransactions] = useState<AITransaction[]>([]);
  const [aiRunning, setAiRunning] = useState(false);
  const aiIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── AI Withdrawal simulation ────────────────────────────────────────────
  const [aiWithdrawalAmount, setAiWithdrawalAmount] = useState('');
  const [aiWithdrawalMethod, setAiWithdrawalMethod] = useState('USDT');
  const [aiWithdrawals, setAiWithdrawals] = useState<AIWithdrawalEntry[]>([]);

  // ── Refresh data ─────────────────────────────────────────────────────────
  const refreshData = () => {
    setUsers(getRegisteredUsers());
    setPendingActivations(getPendingActivations());
    setBankAccounts(getBankAccounts());
    setWithdrawals(getWithdrawals());
    setActivationCodes(getActivationCodes());
  };

  useEffect(() => {
    refreshData();
    // Poll every 5 seconds for new registrations
    const interval = setInterval(refreshData, 5000);
    return () => clearInterval(interval);
  }, []);

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleActivateUser = (email: string, activate: boolean) => {
    updateUserActivation(email, activate);
    refreshData();
  };

  const handleBankAction = (id: string, action: 'approved' | 'rejected') => {
    updateBankAccountStatus(id, action);
    refreshData();
  };

  const handleWithdrawalAction = (id: string, action: 'approved' | 'rejected') => {
    updateWithdrawalStatus(id, action);
    refreshData();
  };

  const handleGenerateCodeForUser = () => {
    if (!selectedUserEmail) return;
    const code = generateActivationCode(selectedUserEmail);
    setGeneratedCode(code);
    setActivationCodes(getActivationCodes());
  };

  const handleGenerateGenericCode = () => {
    const code = generateActivationCode();
    setGeneratedCode(code);
    setActivationCodes(getActivationCodes());
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code).catch(() => {});
  };

  const handleConfirmActivation = (email: string) => {
    setConfirmingEmail(email);
    const result = confirmUserActivation(email);
    setConfirmingEmail(null);
    if (result.success) {
      setConfirmSuccess(email);
      setTimeout(() => setConfirmSuccess(null), 3000);
    }
    refreshData();
  };

  const handleSaveContacts = () => {
    const updated: SupportContactLocal[] = [
      { type: 'telegram', value: telegramValue, label: 'Kuber Panel Telegram Group' },
      { type: 'whatsapp', value: whatsappValue, label: 'WhatsApp Support' },
    ];
    saveSupportContacts(updated);
    setContacts(updated);
    setContactsSaved(true);
    setTimeout(() => setContactsSaved(false), 2000);
  };

  // ── AI Fund simulation ──────────────────────────────────────────────────
  const startAiFund = (fund: string) => {
    if (aiIntervalRef.current) clearInterval(aiIntervalRef.current);
    setSelectedFund(fund);
    setAiRunning(true);
    setAiTransactions([]);

    const addTransaction = () => {
      const type: 'credit' | 'debit' = Math.random() > 0.3 ? 'credit' : 'debit';
      const amount = randomAmount(5000, 150000);
      const rate = FUND_RATES[fund] ?? 20;
      const commission = Math.round((amount * rate) / 100);
      const now = new Date();
      const tx: AITransaction = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        name: randomName(),
        type,
        amount,
        commission,
        fundingPercent: rate,
        fund,
        time: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }),
        date: now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      };
      setAiTransactions(prev => [tx, ...prev].slice(0, 20));
    };

    addTransaction();
    aiIntervalRef.current = setInterval(addTransaction, 2000);
  };

  const stopAiFund = () => {
    if (aiIntervalRef.current) clearInterval(aiIntervalRef.current);
    setAiRunning(false);
  };

  useEffect(() => {
    return () => {
      if (aiIntervalRef.current) clearInterval(aiIntervalRef.current);
    };
  }, []);

  const handleAiWithdrawal = () => {
    const amt = Number(aiWithdrawalAmount);
    if (!aiWithdrawalAmount || isNaN(amt) || amt <= 0) return;
    const now = new Date();
    const entry: AIWithdrawalEntry = {
      id: Date.now().toString(),
      amount: amt,
      method: aiWithdrawalMethod,
      time: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }),
      date: now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: 'completed',
    };
    setAiWithdrawals(prev => [entry, ...prev].slice(0, 10));
    setAiWithdrawalAmount('');
  };

  // ── Derived counts ──────────────────────────────────────────────────────
  const pendingBanks = bankAccounts.filter(b => b.status === 'pending');
  const pendingWithdrawals = withdrawals.filter(w => w.status === 'pending');
  const unusedCodes = activationCodes.filter(c => !c.used);

  const fundButtons = [
    { key: 'Gaming', label: '15% Gaming Fund', icon: <Gamepad2 size={18} />, color: 'border-purple-500/40 hover:border-purple-400 text-purple-400' },
    { key: 'Stock', label: '30% Stock Fund', icon: <TrendingUp size={18} />, color: 'border-green-500/40 hover:border-green-400 text-green-400' },
    { key: 'Political', label: '30% Political Fund', icon: <Landmark size={18} />, color: 'border-red-500/40 hover:border-red-400 text-red-400' },
    { key: 'Mixed', label: '25% Mixed Fund', icon: <BarChart3 size={18} />, color: 'border-orange-500/40 hover:border-orange-400 text-orange-400' },
  ];

  return (
    <div className="min-h-screen bg-navy-950">
      <BrandedHeader title="Admin Dashboard" />

      <main className="max-w-3xl mx-auto px-4 py-6">
        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Total Users', value: users.length, color: 'text-blue-400', bg: 'border-blue-500/20' },
            { label: 'Pending Banks', value: pendingBanks.length, color: 'text-yellow-400', bg: 'border-yellow-500/20' },
            { label: 'Pending Withdrawals', value: pendingWithdrawals.length, color: 'text-orange-400', bg: 'border-orange-500/20' },
            { label: 'Pending Activations', value: pendingActivations.length, color: 'text-red-400', bg: 'border-red-500/20' },
          ].map(stat => (
            <div key={stat.label} className={`bg-navy-900 border ${stat.bg} rounded-xl p-3 text-center`}>
              <p className={`text-2xl font-black ${stat.color}`}>{stat.value}</p>
              <p className="text-navy-400 text-xs mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-navy-900 border border-navy-700 w-full grid grid-cols-5 mb-6 h-auto p-1">
            {[
              { value: 'users', icon: <Users size={14} />, label: 'Users' },
              { value: 'banks', icon: <Building2 size={14} />, label: 'Banks' },
              { value: 'activity', icon: <Activity size={14} />, label: 'AI Fund' },
              { value: 'withdrawals', icon: <ArrowUpCircle size={14} />, label: 'Withdraw' },
              { value: 'settings', icon: <Settings size={14} />, label: 'Settings' },
            ].map(tab => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="flex flex-col items-center gap-0.5 py-2 text-xs data-[state=active]:bg-gold-500/20 data-[state=active]:text-gold-400"
              >
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* ── USERS TAB ─────────────────────────────────────────────── */}
          <TabsContent value="users" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-gold-300 font-semibold flex items-center gap-2">
                <Users size={16} /> User Management
              </h3>
              <button onClick={refreshData} className="text-navy-400 hover:text-gold-400 transition-colors" title="Refresh">
                <RefreshCw size={16} />
              </button>
            </div>

            {/* ── Pending Activations Section ── */}
            {pendingActivations.length > 0 && (
              <div className="bg-navy-900 border border-yellow-500/30 rounded-2xl p-5">
                <h4 className="text-yellow-400 font-semibold mb-3 flex items-center gap-2">
                  <Clock size={16} />
                  Pending Activation Requests ({pendingActivations.length})
                </h4>
                <div className="space-y-3">
                  {pendingActivations.map(user => (
                    <div
                      key={user.email}
                      className="bg-navy-800 border border-yellow-500/20 rounded-xl px-4 py-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-white font-semibold text-sm">{user.name}</p>
                          <p className="text-navy-400 text-xs truncate">{user.email}</p>
                          <p className="text-navy-500 text-xs mt-0.5">
                            Registered: {formatDateTime(user.registeredAt)}
                          </p>
                          {user.pendingCode && (
                            <div className="mt-1.5 flex items-center gap-2">
                              <span className="text-navy-500 text-xs">Code:</span>
                              <span className="font-mono text-yellow-400 text-xs bg-yellow-900/20 px-2 py-0.5 rounded border border-yellow-500/20">
                                {user.pendingCode}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col gap-2 flex-shrink-0">
                          {confirmSuccess === user.email ? (
                            <span className="flex items-center gap-1 text-green-400 text-xs font-semibold">
                              <CheckCircle size={14} /> Activated!
                            </span>
                          ) : (
                            <button
                              onClick={() => handleConfirmActivation(user.email)}
                              disabled={confirmingEmail === user.email}
                              className="flex items-center gap-1.5 bg-green-900/40 hover:bg-green-900/60 text-green-400 border border-green-500/30 text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors disabled:opacity-50"
                            >
                              {confirmingEmail === user.email ? (
                                <span className="w-3 h-3 border border-green-400/40 border-t-green-400 rounded-full animate-spin" />
                              ) : (
                                <UserCheck size={13} />
                              )}
                              Confirm Activation
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Activation Code Generation ── */}
            <div className="bg-navy-900 border border-gold-400/20 rounded-2xl p-5">
              <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                <Key size={16} className="text-gold-400" /> Generate Activation Code
              </h4>

              {/* Generate for specific user */}
              <div className="mb-4">
                <Label className="text-navy-300 text-xs mb-1.5 block">Generate for a specific user:</Label>
                <div className="flex gap-2">
                  <select
                    value={selectedUserEmail}
                    onChange={e => { setSelectedUserEmail(e.target.value); setGeneratedCode(null); }}
                    className="flex-1 bg-navy-800 border border-navy-600 text-white text-sm rounded-lg px-3 py-2 focus:border-gold-400 focus:outline-none"
                  >
                    <option value="">-- Select User --</option>
                    {users.map(u => (
                      <option key={u.email} value={u.email}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                  <Button
                    onClick={handleGenerateCodeForUser}
                    disabled={!selectedUserEmail}
                    className="bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold rounded-xl text-sm px-4 disabled:opacity-40"
                  >
                    Generate
                  </Button>
                </div>
              </div>

              {/* Or generate generic */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex-1 h-px bg-navy-700" />
                <span className="text-navy-500 text-xs">or</span>
                <div className="flex-1 h-px bg-navy-700" />
              </div>
              <Button
                onClick={handleGenerateGenericCode}
                variant="outline"
                className="border-gold-400/30 text-gold-400 hover:bg-gold-500/10 rounded-xl mb-4 w-full"
              >
                Generate Generic Code
              </Button>

              {/* Show generated code */}
              {generatedCode && (
                <div className="bg-green-900/20 border border-green-500/30 rounded-xl px-4 py-3 flex items-center justify-between mb-4">
                  <div>
                    <p className="text-navy-400 text-xs mb-0.5">Generated Code:</p>
                    <p className="font-mono text-green-400 font-bold text-lg tracking-widest">{generatedCode}</p>
                  </div>
                  <button
                    onClick={() => handleCopyCode(generatedCode)}
                    className="text-navy-400 hover:text-gold-400 transition-colors ml-3"
                    title="Copy code"
                  >
                    <Copy size={18} />
                  </button>
                </div>
              )}

              {/* All codes list */}
              {activationCodes.length > 0 && (
                <>
                  <p className="text-navy-400 text-xs mb-2">All Codes ({unusedCodes.length} active):</p>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {[...activationCodes].reverse().map(code => (
                      <div
                        key={code.code}
                        className={`flex items-center justify-between px-3 py-2 rounded-lg border ${
                          code.used
                            ? 'bg-navy-800/30 border-navy-700/30 opacity-50'
                            : 'bg-navy-800 border-gold-400/20'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <span className="font-mono text-sm text-white">{code.code}</span>
                          {code.assignedTo && (
                            <span className="text-navy-500 text-xs ml-2">→ {code.assignedTo}</span>
                          )}
                          {code.used && (
                            <span className="text-navy-500 text-xs ml-2">
                              Used{code.usedBy ? ` by ${code.usedBy}` : ''}
                            </span>
                          )}
                        </div>
                        {!code.used && (
                          <button
                            onClick={() => handleCopyCode(code.code)}
                            className="text-navy-400 hover:text-gold-400 transition-colors ml-2 flex-shrink-0"
                            title="Copy code"
                          >
                            <Copy size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* ── Registered Users List ── */}
            <div className="bg-navy-900 border border-navy-700 rounded-2xl p-5">
              <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                <Shield size={15} className="text-gold-400" />
                All Registered Users ({users.length})
              </h4>
              {users.length === 0 ? (
                <div className="text-center py-6">
                  <AlertCircle size={32} className="text-navy-600 mx-auto mb-2" />
                  <p className="text-navy-500 text-sm">No users registered yet.</p>
                  <p className="text-navy-600 text-xs mt-1">Users will appear here after they register.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {[...users].sort((a, b) => b.registeredAt - a.registeredAt).map(user => {
                    const statusLabel =
                      user.activationStatus === 'confirmed' ? 'Active'
                      : user.activationStatus === 'pending_confirmation' ? 'Pending'
                      : 'Inactive';
                    const statusClass =
                      user.activationStatus === 'confirmed'
                        ? 'bg-green-900/30 text-green-400 border-green-500/30'
                        : user.activationStatus === 'pending_confirmation'
                        ? 'bg-yellow-900/30 text-yellow-400 border-yellow-500/30'
                        : 'bg-red-900/30 text-red-400 border-red-500/30';

                    return (
                      <div
                        key={user.email}
                        className="bg-navy-800 rounded-xl px-4 py-3 border border-navy-700/40"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="text-white font-medium text-sm">{user.name}</p>
                            <p className="text-navy-400 text-xs truncate">{user.email}</p>
                            <p className="text-navy-600 text-xs mt-0.5">
                              Registered: {formatDateTime(user.registeredAt)}
                            </p>
                          </div>
                          <div className="flex flex-col items-end gap-2 flex-shrink-0">
                            <span className={`text-xs px-2 py-0.5 rounded-full border ${statusClass}`}>
                              {statusLabel}
                            </span>
                            {user.activationStatus !== 'confirmed' && (
                              <button
                                onClick={() => handleActivateUser(user.email, true)}
                                className="text-xs px-2.5 py-1 rounded-lg font-medium transition-colors border bg-green-900/40 text-green-400 hover:bg-green-900/60 border-green-500/30"
                              >
                                Force Activate
                              </button>
                            )}
                            {user.activationStatus === 'confirmed' && (
                              <button
                                onClick={() => handleActivateUser(user.email, false)}
                                className="text-xs px-2.5 py-1 rounded-lg font-medium transition-colors border bg-red-900/40 text-red-400 hover:bg-red-900/60 border-red-500/30"
                              >
                                Deactivate
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </TabsContent>

          {/* ── BANKS TAB ─────────────────────────────────────────────── */}
          <TabsContent value="banks" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-gold-300 font-semibold flex items-center gap-2">
                <Building2 size={16} /> Bank Account Verification
              </h3>
              <button onClick={refreshData} className="text-navy-400 hover:text-gold-400 transition-colors" title="Refresh">
                <RefreshCw size={16} />
              </button>
            </div>

            {bankAccounts.length === 0 ? (
              <div className="bg-navy-900 border border-navy-700 rounded-2xl p-10 text-center">
                <Building2 size={40} className="text-navy-600 mx-auto mb-3" />
                <p className="text-navy-400">No bank accounts submitted yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {bankAccounts.map(bank => {
                  const st = statusConfig[bank.status] ?? statusConfig.pending;
                  return (
                    <div key={bank.id} className="bg-navy-900 border border-navy-700/60 rounded-2xl p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-white font-semibold">{bank.holderName}</p>
                          <p className="text-navy-400 text-xs truncate">{bank.userEmail}</p>
                        </div>
                        <span className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border ml-2 flex-shrink-0 ${st.bg} ${st.color}`}>
                          {st.icon} {st.label}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs mb-4">
                        <div>
                          <p className="text-navy-500">Bank</p>
                          <p className="text-white">{bank.bankName}</p>
                        </div>
                        <div>
                          <p className="text-navy-500">Account No.</p>
                          <p className="text-white">****{bank.accountNumber.slice(-4)}</p>
                        </div>
                        <div>
                          <p className="text-navy-500">IFSC</p>
                          <p className="text-white font-mono">{bank.ifscCode}</p>
                        </div>
                        <div>
                          <p className="text-navy-500">Net Banking ID</p>
                          <p className="text-white truncate">{bank.internetBankingId}</p>
                        </div>
                      </div>
                      {bank.status === 'pending' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleBankAction(bank.id, 'approved')}
                            className="flex-1 flex items-center justify-center gap-1.5 bg-green-900/40 hover:bg-green-900/60 text-green-400 border border-green-500/30 py-2 rounded-xl text-sm font-medium transition-colors"
                          >
                            <CheckCircle size={15} /> Approve
                          </button>
                          <button
                            onClick={() => handleBankAction(bank.id, 'rejected')}
                            className="flex-1 flex items-center justify-center gap-1.5 bg-red-900/40 hover:bg-red-900/60 text-red-400 border border-red-500/30 py-2 rounded-xl text-sm font-medium transition-colors"
                          >
                            <XCircle size={15} /> Reject
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* ── AI FUND ACTIVITY TAB ──────────────────────────────────── */}
          <TabsContent value="activity" className="space-y-4">
            <h3 className="text-gold-300 font-semibold flex items-center gap-2">
              <Activity size={16} /> AI Fund Activity Demo
            </h3>

            {/* Fund selector */}
            <div className="grid grid-cols-2 gap-2">
              {fundButtons.map(fb => (
                <button
                  key={fb.key}
                  onClick={() => startAiFund(fb.key)}
                  className={`flex items-center gap-2 bg-navy-900 border ${fb.color} rounded-xl px-3 py-3 text-sm font-medium transition-all ${
                    selectedFund === fb.key && aiRunning ? 'ring-1 ring-current' : ''
                  }`}
                >
                  {fb.icon} {fb.label}
                </button>
              ))}
            </div>

            {aiRunning && (
              <button
                onClick={stopAiFund}
                className="w-full flex items-center justify-center gap-2 bg-red-900/40 border border-red-500/30 text-red-400 hover:bg-red-900/60 py-2.5 rounded-xl text-sm font-medium transition-colors"
              >
                <XCircle size={16} /> Stop Simulation
              </button>
            )}

            {/* AI Withdrawal */}
            <div className="bg-navy-900 border border-navy-700 rounded-2xl p-5">
              <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                <ArrowUpCircle size={15} className="text-orange-400" /> Admin Withdrawal
              </h4>
              <div className="flex gap-2 mb-3">
                <Input
                  type="number"
                  placeholder="Amount (₹)"
                  value={aiWithdrawalAmount}
                  onChange={e => setAiWithdrawalAmount(e.target.value)}
                  className="bg-navy-800 border-navy-600 text-white placeholder:text-navy-500 focus:border-gold-400"
                />
                <select
                  value={aiWithdrawalMethod}
                  onChange={e => setAiWithdrawalMethod(e.target.value)}
                  className="bg-navy-800 border border-navy-600 text-white text-sm rounded-lg px-3 focus:border-gold-400 focus:outline-none"
                >
                  <option>USDT</option>
                  <option>UPI</option>
                  <option>Bank</option>
                </select>
                <Button
                  onClick={handleAiWithdrawal}
                  className="bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl px-4"
                >
                  Add
                </Button>
              </div>
              {aiWithdrawals.length > 0 && (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {aiWithdrawals.map(w => (
                    <div key={w.id} className="flex items-center justify-between bg-navy-800 rounded-lg px-3 py-2 text-sm">
                      <div>
                        <span className="text-white font-medium">₹{w.amount.toLocaleString('en-IN')}</span>
                        <span className="text-navy-400 text-xs ml-2">via {w.method}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-navy-500 text-xs">{w.date}</p>
                        <p className="text-navy-500 text-xs">{w.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* AI Transactions Feed */}
            {aiTransactions.length > 0 && (
              <div className="bg-navy-900 border border-navy-700 rounded-2xl p-5">
                <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <Activity size={15} className="text-teal-400" />
                  Live Transactions — {selectedFund} Fund
                  <span className="ml-auto flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-green-400 text-xs">Live</span>
                  </span>
                </h4>
                <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                  {aiTransactions.map(tx => (
                    <div
                      key={tx.id}
                      className={`rounded-xl px-3 py-3 border ${
                        tx.type === 'credit'
                          ? 'bg-green-900/10 border-green-500/20'
                          : 'bg-red-900/10 border-red-500/20'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-white text-sm font-medium">{tx.name}</p>
                          <div className="flex flex-wrap gap-1.5 mt-1">
                            <span className="inline-flex items-center gap-0.5 bg-gold-900/30 border border-gold-500/20 text-gold-400 text-xs px-1.5 py-0.5 rounded-full">
                              {tx.fundingPercent}% Rate
                            </span>
                            <span className="text-navy-500 text-xs">
                              Commission: ₹{tx.commission.toLocaleString('en-IN')}
                            </span>
                          </div>
                          <div className="mt-1">
                            <p className="text-navy-600 text-xs">{tx.date} · {tx.time}</p>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className={`font-bold text-sm ${tx.type === 'credit' ? 'text-green-400' : 'text-red-400'}`}>
                            {tx.type === 'credit' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                          </p>
                          <p className={`text-xs capitalize ${tx.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                            {tx.type}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          {/* ── WITHDRAWALS TAB ───────────────────────────────────────── */}
          <TabsContent value="withdrawals" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-gold-300 font-semibold flex items-center gap-2">
                <ArrowUpCircle size={16} /> Withdrawal Management
              </h3>
              <button onClick={refreshData} className="text-navy-400 hover:text-gold-400 transition-colors" title="Refresh">
                <RefreshCw size={16} />
              </button>
            </div>

            {withdrawals.length === 0 ? (
              <div className="bg-navy-900 border border-navy-700 rounded-2xl p-10 text-center">
                <ArrowUpCircle size={40} className="text-navy-600 mx-auto mb-3" />
                <p className="text-navy-400">No withdrawal requests yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {[...withdrawals].sort((a, b) => b.requestedAt - a.requestedAt).map(w => {
                  const st = statusConfig[w.status] ?? statusConfig.pending;
                  return (
                    <div key={w.id} className="bg-navy-900 border border-navy-700/60 rounded-2xl p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="text-white font-semibold">₹{w.amount.toLocaleString('en-IN')}</p>
                          <p className="text-navy-400 text-xs">{w.userEmail}</p>
                          <p className="text-navy-500 text-xs mt-0.5">{formatDateTime(w.requestedAt)}</p>
                        </div>
                        <span className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border ml-2 flex-shrink-0 ${st.bg} ${st.color}`}>
                          {st.icon} {st.label}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs mb-4">
                        <div>
                          <p className="text-navy-500">Method</p>
                          <p className="text-white">{w.method}</p>
                        </div>
                        <div>
                          <p className="text-navy-500">Details</p>
                          <p className="text-white truncate">{w.methodDetails}</p>
                        </div>
                      </div>
                      {w.status === 'pending' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleWithdrawalAction(w.id, 'approved')}
                            className="flex-1 flex items-center justify-center gap-1.5 bg-green-900/40 hover:bg-green-900/60 text-green-400 border border-green-500/30 py-2 rounded-xl text-sm font-medium transition-colors"
                          >
                            <CheckCircle size={15} /> Approve
                          </button>
                          <button
                            onClick={() => handleWithdrawalAction(w.id, 'rejected')}
                            className="flex-1 flex items-center justify-center gap-1.5 bg-red-900/40 hover:bg-red-900/60 text-red-400 border border-red-500/30 py-2 rounded-xl text-sm font-medium transition-colors"
                          >
                            <XCircle size={15} /> Reject
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* ── SETTINGS TAB ──────────────────────────────────────────── */}
          <TabsContent value="settings" className="space-y-4">
            <h3 className="text-gold-300 font-semibold flex items-center gap-2">
              <Settings size={16} /> Settings
            </h3>

            <div className="bg-navy-900 border border-navy-700 rounded-2xl p-5">
              <h4 className="text-white font-semibold mb-4 flex items-center gap-2">
                <SiTelegram className="text-blue-400" size={16} /> Support Contacts
              </h4>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-navy-300 text-sm flex items-center gap-2">
                    <SiTelegram size={14} className="text-blue-400" /> Telegram Link
                  </Label>
                  <Input
                    value={telegramValue}
                    onChange={e => setTelegramValue(e.target.value)}
                    placeholder="https://t.me/yourgroup"
                    className="bg-navy-800 border-navy-600 text-white placeholder:text-navy-500 focus:border-gold-400"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-navy-300 text-sm flex items-center gap-2">
                    <SiWhatsapp size={14} className="text-green-400" /> WhatsApp Number / Link
                  </Label>
                  <Input
                    value={whatsappValue}
                    onChange={e => setWhatsappValue(e.target.value)}
                    placeholder="+91 9876543210 or https://wa.me/..."
                    className="bg-navy-800 border-navy-600 text-white placeholder:text-navy-500 focus:border-gold-400"
                  />
                </div>
                <Button
                  onClick={handleSaveContacts}
                  className="w-full bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold rounded-xl"
                >
                  {contactsSaved ? '✓ Saved!' : 'Save Contacts'}
                </Button>
              </div>
            </div>

            {/* System Info */}
            <div className="bg-navy-900 border border-navy-700 rounded-2xl p-5">
              <h4 className="text-white font-semibold mb-3">System Info</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-navy-400">Total Users</span>
                  <span className="text-white font-medium">{users.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-navy-400">Active Users</span>
                  <span className="text-green-400 font-medium">
                    {users.filter(u => u.activationStatus === 'confirmed').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-navy-400">Pending Activations</span>
                  <span className="text-yellow-400 font-medium">{pendingActivations.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-navy-400">Active Codes</span>
                  <span className="text-gold-400 font-medium">{unusedCodes.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-navy-400">Version</span>
                  <span className="text-navy-300 font-mono text-xs">Kuber Panel v3.0</span>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <footer className="text-center py-6 mt-4">
        <p className="text-navy-600 text-xs">
          Built with ❤️ using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold-600 hover:text-gold-400 transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
