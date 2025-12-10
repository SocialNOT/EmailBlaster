import React, { useState } from 'react';
import { Server, Plus, Trash2, Edit2, Shield, Power, Save, X, Check } from 'lucide-react';
import { SmtpAccount } from '../types';
import toast from 'react-hot-toast';

// Mock Initial Data
const INITIAL_ACCOUNTS: SmtpAccount[] = [
  { id: '1', provider: 'gmail', email: 'outreach.team@gmail.com', hourly_limit: 50, is_active: true },
  { id: '2', provider: 'outlook', email: 'sales.rep@outlook.com', hourly_limit: 100, is_active: true },
  { id: '3', provider: 'sendgrid', email: 'marketing@corp.com', hourly_limit: 2000, is_active: false },
];

const Settings: React.FC = () => {
  const [accounts, setAccounts] = useState<SmtpAccount[]>(INITIAL_ACCOUNTS);
  const [isAdding, setIsAdding] = useState(false);
  const [newAccount, setNewAccount] = useState<Partial<SmtpAccount>>({
    provider: 'gmail',
    email: '',
    hourly_limit: 50,
    is_active: true
  });

  const toggleStatus = (id: string) => {
    setAccounts(prev => prev.map(acc => 
      acc.id === id ? { ...acc, is_active: !acc.is_active } : acc
    ));
    toast.success("Account status updated");
  };

  const deleteAccount = (id: string) => {
    setAccounts(prev => prev.filter(acc => acc.id !== id));
    toast.error("SMTP Account removed");
  };

  const handleAdd = () => {
    if (!newAccount.email) return toast.error("Email is required");
    
    const account: SmtpAccount = {
      id: Math.random().toString(36).substr(2, 9),
      provider: newAccount.provider || 'gmail',
      email: newAccount.email,
      hourly_limit: newAccount.hourly_limit || 50,
      is_active: true
    };

    setAccounts([...accounts, account]);
    setIsAdding(false);
    setNewAccount({ provider: 'gmail', email: '', hourly_limit: 50 });
    toast.success("New SMTP Node attached");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex justify-between items-end border-b border-slate-800 pb-6">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Server className="text-emerald-500" />
            System Configuration
          </h2>
          <p className="text-slate-500 mt-1">Manage outbound SMTP nodes and rotation logic.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)]"
        >
          <Plus size={18} />
          Add Node
        </button>
      </div>

      {/* Add Account Form */}
      {isAdding && (
        <div className="bg-slate-900/50 border border-emerald-500/30 rounded-xl p-6 animate-in slide-in-from-top-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-emerald-400">Configure New Uplink</h3>
            <button onClick={() => setIsAdding(false)} className="text-slate-500 hover:text-white"><X size={18} /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-xs text-slate-500 uppercase mb-1">Provider</label>
              <select 
                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-slate-200 focus:border-emerald-500 outline-none"
                value={newAccount.provider}
                onChange={e => setNewAccount({...newAccount, provider: e.target.value})}
              >
                <option value="gmail">Google Workspace (Gmail)</option>
                <option value="outlook">Microsoft 365 (Outlook)</option>
                <option value="sendgrid">SendGrid API</option>
                <option value="custom">Custom SMTP</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-500 uppercase mb-1">Email / Username</label>
              <input 
                type="email"
                placeholder="sender@domain.com"
                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-slate-200 focus:border-emerald-500 outline-none"
                value={newAccount.email}
                onChange={e => setNewAccount({...newAccount, email: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 uppercase mb-1">Hourly Limit</label>
              <input 
                type="number"
                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-slate-200 focus:border-emerald-500 outline-none"
                value={newAccount.hourly_limit}
                onChange={e => setNewAccount({...newAccount, hourly_limit: parseInt(e.target.value)})}
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button 
              onClick={handleAdd}
              className="flex items-center gap-2 px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded transition-colors"
            >
              <Save size={18} />
              Initialize Node
            </button>
          </div>
        </div>
      )}

      {/* Account List */}
      <div className="grid grid-cols-1 gap-4">
        {accounts.map((acc) => (
          <div 
            key={acc.id} 
            className={`group flex items-center justify-between p-5 rounded-xl border transition-all ${
              acc.is_active 
                ? 'bg-surface border-slate-800 hover:border-slate-700' 
                : 'bg-slate-950/50 border-slate-900 opacity-75'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-lg ${
                acc.is_active ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-800 text-slate-500'
              }`}>
                <Shield size={24} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-lg text-slate-200">{acc.email}</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-400 uppercase tracking-wider">{acc.provider}</span>
                </div>
                <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
                  <span className="flex items-center gap-1">
                    Limit: <span className="text-slate-300 font-mono">{acc.hourly_limit}/hr</span>
                  </span>
                  <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                  <span className={acc.is_active ? 'text-emerald-500' : 'text-slate-500'}>
                    {acc.is_active ? 'Active Node' : 'Offline'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={() => toggleStatus(acc.id)}
                className={`p-2 rounded hover:bg-slate-800 transition-colors ${
                  acc.is_active ? 'text-emerald-500' : 'text-slate-600'
                }`}
                title={acc.is_active ? "Deactivate" : "Activate"}
              >
                <Power size={20} />
              </button>
              <button 
                className="p-2 rounded text-slate-400 hover:text-blue-400 hover:bg-slate-800 transition-colors"
                title="Edit Configuration"
              >
                <Edit2 size={20} />
              </button>
              <button 
                onClick={() => deleteAccount(acc.id)}
                className="p-2 rounded text-slate-400 hover:text-rose-500 hover:bg-slate-800 transition-colors"
                title="Terminate Node"
              >
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        ))}
        
        {accounts.length === 0 && (
          <div className="text-center py-12 text-slate-500 bg-slate-900/20 border border-slate-800 border-dashed rounded-xl">
            <Server size={48} className="mx-auto mb-4 opacity-20" />
            <p>No SMTP nodes configured. Add an uplink to begin.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Settings;