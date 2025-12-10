import React, { useState, useRef } from 'react';
import { Upload, Sparkles, FileText, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { generateIcebreaker } from '../services/geminiService';
import { Lead } from '../types';
import toast from 'react-hot-toast';

const LeadEnricher: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mock CSV Parsing
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // In a real app, use PapaParse here. We'll simulate parsing.
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      // Simple split for demo purposes (assumes header + rows)
      const lines = text.split('\n').filter(l => l.trim() !== '').slice(1);
      
      const parsedLeads: Lead[] = lines.map((line, idx) => {
        const [email, name, company, bio] = line.split(',');
        return {
          id: `lead-${idx}`,
          email: email?.trim() || `lead${idx}@example.com`,
          firstName: name?.trim(),
          company: company?.trim(),
          linkedin_bio: bio?.trim() || "Technology executive focused on cloud scaling.",
          status: 'new'
        };
      });

      setLeads(parsedLeads);
      toast.success(`Imported ${parsedLeads.length} targets.`);
    };
    reader.readAsText(file);
  };

  const startEnrichment = async () => {
    if (leads.length === 0) return;
    setIsProcessing(true);
    setProgress(0);

    const enrichedLeads = [...leads];
    
    for (let i = 0; i < enrichedLeads.length; i++) {
      const lead = enrichedLeads[i];
      try {
        const icebreaker = await generateIcebreaker(
          lead.firstName || 'there',
          lead.company || 'their company',
          lead.linkedin_bio
        );
        
        enrichedLeads[i] = {
          ...lead,
          ai_icebreaker: icebreaker,
          status: 'enriched'
        };
        
        // Update state progressively
        setLeads([...enrichedLeads]);
        setProgress(Math.round(((i + 1) / enrichedLeads.length) * 100));
        
      } catch (error) {
        console.error("Failed to enrich lead", error);
        enrichedLeads[i].status = 'bounced'; // Using 'bounced' as error state here for UI
      }
    }

    setIsProcessing(false);
    toast.success("Mission Accomplished: All leads enriched.");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header / Actions */}
      <div className="flex items-center justify-between bg-surface border border-slate-800 p-6 rounded-xl">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <CrosshairIcon className="text-emerald-500" />
            Target Acquisition
          </h2>
          <p className="text-slate-500 text-sm mt-1">Upload CSV leads to generate AI-powered psychological hooks.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative">
            <input 
              type="file" 
              accept=".csv"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition-colors"
            >
              <Upload size={18} />
              Import CSV
            </button>
          </div>
          
          <button 
            onClick={startEnrichment}
            disabled={isProcessing || leads.length === 0}
            className={`flex items-center gap-2 px-6 py-2 rounded-lg font-medium transition-all ${
              isProcessing || leads.length === 0
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)]'
            }`}
          >
            {isProcessing ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Sparkles size={18} />
            )}
            {isProcessing ? 'Enriching Targets...' : 'Engage Sniper AI'}
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      {isProcessing && (
        <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
          <div 
            className="h-full bg-emerald-500 transition-all duration-300 ease-out relative"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute inset-0 bg-white/20 animate-pulse" />
          </div>
        </div>
      )}

      {/* Data Grid */}
      {leads.length > 0 && (
        <div className="bg-surface border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-slate-950/80">
                <tr>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Target</th>
                  <th className="px-6 py-4">Bio / Context</th>
                  <th className="px-6 py-4 w-1/3">AI Icebreaker</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-800/20 transition-colors group">
                    <td className="px-6 py-4">
                      {lead.status === 'enriched' ? (
                        <span className="text-emerald-500 flex items-center gap-1">
                          <CheckCircle2 size={16} /> Enriched
                        </span>
                      ) : lead.status === 'new' ? (
                        <span className="text-slate-500 flex items-center gap-1">
                          <FileText size={16} /> Pending
                        </span>
                      ) : (
                         <span className="text-rose-500 flex items-center gap-1">
                          <AlertTriangle size={16} /> Error
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-200">{lead.email}</div>
                      <div className="text-xs text-slate-500">{lead.firstName} @ {lead.company}</div>
                    </td>
                    <td className="px-6 py-4 max-w-xs truncate text-slate-500">
                      {lead.linkedin_bio}
                    </td>
                    <td className="px-6 py-4">
                      {lead.ai_icebreaker ? (
                        <div className="p-3 bg-slate-900/50 border border-slate-800 rounded text-emerald-100/90 text-sm leading-relaxed relative group-hover:border-emerald-500/30 transition-colors">
                          <Sparkles size={12} className="absolute top-2 right-2 text-emerald-500/50" />
                          "{lead.ai_icebreaker}"
                        </div>
                      ) : (
                        <span className="text-slate-600 italic">Waiting for generation...</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

const CrosshairIcon = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={`w-6 h-6 ${className}`}
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="22" y1="12" x2="18" y2="12" />
    <line x1="6" y1="12" x2="2" y2="12" />
    <line x1="12" y1="6" x2="12" y2="2" />
    <line x1="12" y1="22" x2="12" y2="18" />
  </svg>
);

export default LeadEnricher;