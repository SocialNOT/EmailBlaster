import React, { useState } from 'react';
import { LayoutDashboard, Crosshair, FlaskConical, Settings as SettingsIcon, Menu } from 'lucide-react';
import Dashboard from './components/Dashboard';
import LeadEnricher from './components/LeadEnricher';
import Settings from './components/Settings';
import { Toaster } from 'react-hot-toast';

// Simple Navigation Component
const NavItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`flex items-center space-x-3 w-full p-3 rounded-r-lg transition-all duration-200 border-l-2 ${
      active
        ? 'bg-slate-800/50 border-emerald-500 text-emerald-400'
        : 'border-transparent text-slate-400 hover:bg-slate-900 hover:text-slate-200'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium tracking-wide text-sm">{label}</span>
  </button>
);

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'sniper' | 'scientist' | 'settings'>('dashboard');

  return (
    <div className="flex h-screen bg-background font-sans">
      <Toaster 
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1e293b',
            color: '#e2e8f0',
            border: '1px solid #334155'
          }
        }}
      />
      
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 border-r border-slate-800 bg-surface flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse" />
            OMNI<span className="text-emerald-500">BLASTER</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest">v2.4.0 <span className="text-emerald-500">ONLINE</span></p>
        </div>

        <nav className="flex-1 py-6 space-y-1 pr-4">
          <NavItem 
            icon={LayoutDashboard} 
            label="War Room" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <NavItem 
            icon={Crosshair} 
            label="The Sniper" 
            active={activeTab === 'sniper'} 
            onClick={() => setActiveTab('sniper')} 
          />
          <NavItem 
            icon={FlaskConical} 
            label="The Scientist" 
            active={activeTab === 'scientist'} 
            onClick={() => setActiveTab('scientist')} 
          />
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={() => setActiveTab('settings')}
            className={`flex items-center space-x-2 w-full p-2 transition-colors ${
              activeTab === 'settings' ? 'text-emerald-400' : 'text-slate-500 hover:text-white'
            }`}
          >
            <SettingsIcon size={18} />
            <span className="text-sm">System Config</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto relative">
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-8 bg-surface/50 backdrop-blur-sm sticky top-0 z-10">
          <h2 className="text-lg font-semibold text-slate-200">
            {activeTab === 'dashboard' && 'War Room // Live Operations'}
            {activeTab === 'sniper' && 'The Sniper // AI Enrichment'}
            {activeTab === 'scientist' && 'The Scientist // Analytics & Sentiment'}
            {activeTab === 'settings' && 'System Configuration // Nodes'}
          </h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 bg-slate-900 rounded-full border border-slate-800">
              <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
              <span className="text-xs font-mono text-emerald-500">SMTP: ROTATING</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-slate-900 rounded-full border border-slate-800">
              <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
              <span className="text-xs font-mono text-yellow-500">QSTASH: IDLE</span>
            </div>
          </div>
        </header>

        <div className="p-8">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'sniper' && <LeadEnricher />}
          {activeTab === 'settings' && <Settings />}
          {activeTab === 'scientist' && (
            <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500">
              <FlaskConical size={64} className="mb-4 opacity-20" />
              <p className="text-xl">Analytics Module Initializing...</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;