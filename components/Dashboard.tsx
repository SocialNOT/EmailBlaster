import React, { useEffect, useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend, Cell
} from 'recharts';
import { Activity, Send, Eye, MousePointer, AlertCircle, Terminal, TrendingUp } from 'lucide-react';
import { Campaign, EmailLog } from '../types';
import toast from 'react-hot-toast';

// Mock Data for Charts
const TRAFFIC_DATA = [
  { time: '00:00', sent: 400, opened: 240, clicked: 100 },
  { time: '04:00', sent: 300, opened: 139, clicked: 80 },
  { time: '08:00', sent: 2000, opened: 980, clicked: 300 },
  { time: '12:00', sent: 2780, opened: 1908, clicked: 600 },
  { time: '16:00', sent: 1890, opened: 1480, clicked: 450 },
  { time: '20:00', sent: 2390, opened: 1800, clicked: 500 },
  { time: '23:59', sent: 3490, opened: 2300, clicked: 700 },
];

const CAMPAIGN_PERFORMANCE = [
  { name: 'SaaS Outreach', sent: 4000, opened: 2400, clicked: 400 },
  { name: 'Webinar', sent: 3000, opened: 1398, clicked: 900 },
  { name: 'Newsletter', sent: 2000, opened: 1800, clicked: 1200 },
  { name: 'Cold Blast', sent: 2780, opened: 390, clicked: 80 },
];

const MOCK_CAMPAIGNS: Campaign[] = [
  { id: '1', name: 'SaaS Outreach - Q3', status: 'active', sent: 1240, opens: 843, openRate: 68 },
  { id: '2', name: 'Webinar Invites', status: 'paused', sent: 500, opens: 120, openRate: 24 },
  { id: '3', name: 'Partnership Blast', status: 'completed', sent: 2500, opens: 1890, openRate: 75.6 },
];

// Custom Tooltip Component for Recharts
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-slate-700 p-3 rounded shadow-xl bg-opacity-95 backdrop-blur-sm">
        <p className="text-slate-400 font-mono text-xs mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2 text-xs mb-1">
            <div className="w-2 h-2 rounded-full shadow-[0_0_5px]" style={{ backgroundColor: entry.color, boxShadow: `0 0 5px ${entry.color}` }} />
            <span className="text-slate-300 capitalize min-w-[60px]">{entry.name}:</span>
            <span className="text-slate-100 font-bold font-mono">{entry.value.toLocaleString()}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const StatCard = ({ label, value, subtext, icon: Icon, color }: any) => (
  <div className="bg-surface border border-slate-800 rounded-xl p-6 relative overflow-hidden group hover:border-slate-700 transition-colors">
    <div className={`absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity ${color}`}>
      <Icon size={80} />
    </div>
    <div className="relative z-10">
      <div className="flex items-center gap-2 mb-3 text-slate-400">
        <div className={`p-2 rounded-lg bg-opacity-10 ${color.replace('text-', 'bg-')}`}>
          <Icon size={18} className={color} />
        </div>
        <span className="text-xs font-semibold uppercase tracking-widest">{label}</span>
      </div>
      <div className="text-3xl font-bold text-white mb-2 font-mono tracking-tight">{value}</div>
      <div className={`text-xs flex items-center gap-1 ${color}`}>
        <TrendingUp size={12} />
        {subtext}
      </div>
    </div>
  </div>
);

const Dashboard: React.FC = () => {
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [isLive, setIsLive] = useState(true);

  // Simulate Realtime Logs
  useEffect(() => {
    if (!isLive) return;

    const interval = setInterval(() => {
      const statuses: EmailLog['status'][] = ['sent', 'opened', 'clicked'];
      const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
      
      const newLog: EmailLog = {
        id: Math.random().toString(36).substr(2, 9),
        lead_email: `user${Math.floor(Math.random() * 1000)}@corp.com`,
        campaign_id: '1',
        status: randomStatus,
        sent_at: new Date().toISOString(),
        smtp_provider: Math.random() > 0.5 ? 'gmail' : 'outlook'
      };

      setLogs(prev => [newLog, ...prev].slice(0, 15));
      
      if (randomStatus === 'opened') {
        toast.success(`Email opened by ${newLog.lead_email}`, { 
          icon: '👀',
          style: { background: '#0f172a', color: '#fff', borderColor: '#334155' }
        });
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [isLive]);

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="Volume (24h)" 
          value="14,203" 
          subtext="+12% velocity" 
          icon={Send} 
          color="text-emerald-500" 
        />
        <StatCard 
          label="Global Open Rate" 
          value="64.2%" 
          subtext="Above benchmark" 
          icon={Eye} 
          color="text-blue-500" 
        />
        <StatCard 
          label="Click Through" 
          value="18.9%" 
          subtext="High intent" 
          icon={MousePointer} 
          color="text-purple-500" 
        />
        <StatCard 
          label="Health Score" 
          value="98.8%" 
          subtext="IP Reputation: High" 
          icon={Activity} 
          color="text-rose-500" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Traffic Chart */}
        <div className="lg:col-span-2 bg-surface border border-slate-800 rounded-xl overflow-hidden flex flex-col h-[450px]">
          <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/50">
            <h3 className="font-semibold text-slate-200 flex items-center gap-2">
              <Activity size={18} className="text-emerald-500" />
              Traffic Velocity
            </h3>
            <div className="flex gap-2">
               <span className="flex items-center gap-1 text-xs text-slate-400">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div> Sent
               </span>
               <span className="flex items-center gap-1 text-xs text-slate-400">
                  <div className="w-2 h-2 rounded-full bg-blue-500"></div> Opened
               </span>
            </div>
          </div>
          <div className="flex-1 p-4 w-full h-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={TRAFFIC_DATA}>
                <defs>
                  <linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorOpened" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="sent" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorSent)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="opened" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorOpened)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Real-time Logs */}
        <div className="bg-surface border border-slate-800 rounded-xl overflow-hidden flex flex-col h-[450px]">
          <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/50">
            <h3 className="font-semibold text-slate-200 flex items-center gap-2">
              <Terminal size={18} className="text-slate-400" />
              Stream
            </h3>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-xs text-slate-500 font-mono">LIVE</span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-2 font-mono text-xs custom-scrollbar">
            {logs.map((log) => (
              <div key={log.id} className="group flex items-start gap-3 p-2 rounded hover:bg-slate-800/50 transition-colors border-l-2 border-transparent hover:border-slate-700">
                <div className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 transition-all group-hover:scale-125 ${
                  log.status === 'opened' ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]' :
                  log.status === 'clicked' ? 'bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.6)]' :
                  'bg-emerald-500'
                }`} />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <span className={`font-bold ${
                       log.status === 'opened' ? 'text-blue-400' :
                       log.status === 'clicked' ? 'text-purple-400' :
                       'text-emerald-400'
                    }`}>
                      {log.status.toUpperCase()}
                    </span>
                    <span className="text-slate-600 text-[10px]">{log.sent_at.split('T')[1].split('.')[0]}</span>
                  </div>
                  <div className="text-slate-400 truncate opacity-80 group-hover:opacity-100">{log.lead_email}</div>
                </div>
              </div>
            ))}
            {logs.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-slate-600 gap-2">
                <div className="w-4 h-4 border-2 border-slate-600 border-t-transparent rounded-full animate-spin"></div>
                Connecting to stream...
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Campaign Performance Bar Chart */}
        <div className="bg-surface border border-slate-800 rounded-xl overflow-hidden flex flex-col h-[350px]">
          <div className="px-6 py-4 border-b border-slate-800 bg-slate-950/50">
            <h3 className="font-semibold text-slate-200">Campaign Conversion</h3>
          </div>
          <div className="flex-1 p-4 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CAMPAIGN_PERFORMANCE} barSize={20}>
                 <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                 <XAxis dataKey="name" stroke="#64748b" tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                 <Tooltip content={<CustomTooltip />} cursor={{fill: '#1e293b', opacity: 0.4}} />
                 <Legend iconType="circle" wrapperStyle={{paddingTop: '10px'}} />
                 <Bar dataKey="sent" fill="#334155" name="Sent" radius={[4, 4, 0, 0]} />
                 <Bar dataKey="opened" fill="#3b82f6" name="Opened" radius={[4, 4, 0, 0]} />
                 <Bar dataKey="clicked" fill="#f43f5e" name="Clicked" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Active Campaigns Table */}
        <div className="bg-surface border border-slate-800 rounded-xl overflow-hidden h-[350px] flex flex-col">
          <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/50">
            <h3 className="font-semibold text-slate-200">Campaign Status</h3>
            <button className="text-xs text-emerald-500 hover:text-emerald-400 font-medium">Manage All</button>
          </div>
          <div className="overflow-auto custom-scrollbar">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-slate-900/50 sticky top-0 backdrop-blur-sm z-10">
                <tr>
                  <th className="px-6 py-3 font-medium">Name</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 text-right font-medium">Health</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {MOCK_CAMPAIGNS.map((campaign) => (
                  <tr key={campaign.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-3 font-medium text-slate-300">{campaign.name}</td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase border ${
                        campaign.status === 'active' 
                          ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                          : campaign.status === 'paused'
                          ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                          : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                      }`}>
                        {campaign.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <span className="text-slate-400 text-xs">{campaign.openRate}% Open</span>
                        <div className="w-16 h-1 bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              campaign.openRate > 50 ? 'bg-emerald-500' : 'bg-yellow-500'
                            }`}
                            style={{ width: `${campaign.openRate}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;