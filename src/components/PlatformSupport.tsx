/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  RefreshCw,
  Clock,
  Database,
  LifeBuoy,
  CreditCard,
  CheckCircle,
  UploadCloud,
  Cpu
} from "lucide-react";

interface Ticket {
  id: string;
  title: string;
  sender: string;
  priority: "Low" | "Medium" | "High" | "Critical";
  status: "Open" | "Resolved";
  timestamp: string;
}

export const PlatformSupport: React.FC = () => {
  // Node Scope State
  const [selectedNode, setSelectedNode] = useState("Thapar Main Cluster");
  
  // Integration Sync State
  const [isSyncingLms, setIsSyncingLms] = useState(false);
  const [lmsLastSynced, setLmsLastSynced] = useState("2026-07-07 08:30");
  const [lmsSystem, setLmsSystem] = useState("Canvas LMS");
  
  // Backup State
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [backupLogs, setBackupLogs] = useState<string[]>([
    "2026-07-07 09:00:00 [INFO] Auto-backup routine triggered successfully.",
    "2026-07-07 09:00:02 [INFO] Compressing PostgreSQL database clusters (24.2 MB)...",
    "2026-07-07 09:00:05 [INFO] Syncing encrypted student evidence storage blobs to hot storage...",
    "2026-07-07 09:00:08 [SUCCESS] Snapshot replication #BKP-20260707-01 completed. Target: Asia-Southeast1 Cloud Run buckets."
  ]);

  // Support Ticket Console State
  const [tickets, setTickets] = useState<Ticket[]>([
    { id: "TKT-3902", title: "UCS301 End-Semester backup file verification", sender: "Dr. Rajiv Kumar", priority: "High", status: "Open", timestamp: "10 mins ago" },
    { id: "TKT-3891", title: "CSED HOD access token renewal", sender: "Dr. Rajesh Pathak", priority: "Medium", status: "Resolved", timestamp: "2 hours ago" },
    { id: "TKT-3870", title: "Proctoring camera stream resolution lag on low band", sender: "Dr. Rahul Dev", priority: "Critical", status: "Open", timestamp: "5 hours ago" }
  ]);

  const [newTicketTitle, setNewTicketTitle] = useState("");
  const [newTicketPriority, setNewTicketPriority] = useState<"Low" | "Medium" | "High" | "Critical">("High");

  const handleSyncLms = () => {
    setIsSyncingLms(true);
    setTimeout(() => {
      setIsSyncingLms(false);
      const now = new Date().toISOString().replace("T", " ").substring(0, 16);
      setLmsLastSynced(now);
    }, 1500);
  };

  const handleTriggerBackup = () => {
    setIsBackingUp(true);
    setTimeout(() => {
      setIsBackingUp(false);
      const now = new Date().toISOString().replace("T", " ").substring(0, 19);
      setBackupLogs(prev => [
        `${now} [SUCCESS] Manual forensic archive executed. Hot DB snap replicated.`,
        ...prev
      ]);
    }, 1500);
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicketTitle.trim()) return;
    const newTkt: Ticket = {
      id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
      title: newTicketTitle,
      sender: "EvalTrust Superuser",
      priority: newTicketPriority,
      status: "Open",
      timestamp: "Just now"
    };
    setTickets(prev => [newTkt, ...prev]);
    setNewTicketTitle("");
  };

  const handleResolveTicket = (id: string) => {
    setTickets(prev =>
      prev.map(t => (t.id === id ? { ...t, status: "Resolved" as const } : t))
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-xs">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#E21F26] bg-red-50 border border-red-100 px-2.5 py-1 rounded-full">
          Admin Console
        </span>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2 mt-2">
          <LifeBuoy className="w-6 h-6 text-[#E21F26]" />
          <span>Platform Support & Diagnostics</span>
        </h2>
        <p className="text-slate-500 font-medium text-xs mt-1">
          Monitor node clusters, schedule continuous system snapshot failovers, manage canvas LMS gateways, and resolve SLA support inquiries.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Column 1: Cluster & Server Node Configurations */}
        <div className="bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <CreditCard className="w-5 h-5 text-[#E21F26]" />
              <span>SaaS Node Clusters</span>
            </h3>
            <p className="text-xs text-slate-400">Manage active node clusters & regional groups.</p>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-slate-900 text-white rounded-xl text-xs space-y-2 shadow-xs">
              <div className="flex justify-between items-center">
                <span className="font-bold tracking-wider text-[9px] uppercase text-slate-400">Primary Node Scope</span>
                <span className="bg-emerald-500 text-white font-bold text-[8px] tracking-wider uppercase px-2 py-0.5 rounded-full">Active</span>
              </div>
              <h4 className="text-base font-bold text-slate-50">{selectedNode}</h4>
              <p className="text-slate-400 text-[10px]">Configured for Thapar School of Computer Science.</p>
              <div className="border-t border-slate-800 pt-2 flex justify-between items-center text-[10px]">
                <span className="font-medium text-slate-400">Status Check:</span>
                <span className="font-mono font-bold text-emerald-400">OPERATIONAL</span>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Switch Node Cluster</label>
              <select
                value={selectedNode}
                onChange={e => setSelectedNode(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#E21F26]"
              >
                <option value="Thapar CSED Cluster 1">Thapar CSED Cluster 1 (Main)</option>
                <option value="Thapar COE Cluster 2">Thapar COE Cluster 2 (Lab Backup)</option>
                <option value="TIET Sandbox Cluster">TIET Sandbox Cluster (Staging)</option>
              </select>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-500">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Resource Status</span>
              <div className="flex justify-between items-center text-[11px]">
                <span>Evaluator Seats Used:</span>
                <strong className="text-slate-800 font-semibold">24 / 150</strong>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-[#E21F26] h-full rounded-full transition-all" style={{ width: "16%" }}></div>
              </div>
              <div className="flex justify-between items-center text-[11px] pt-1">
                <span>Registered Students:</span>
                <strong className="text-slate-800 font-semibold">15,000+</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Column 2: LMS/SIS Integrations & Object Sync */}
        <div className="bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <UploadCloud className="w-5 h-5 text-[#E21F26]" />
              <span>LMS Integration Gateway</span>
            </h3>
            <p className="text-xs text-slate-400">Synchronize assessment curves with external platforms.</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Target University LMS</label>
              <select
                value={lmsSystem}
                onChange={e => setLmsSystem(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#E21F26]"
              >
                <option value="Canvas LMS">Canvas LMS (TIET Official)</option>
                <option value="Moodle Hub">Moodle Hub (CSED Sandbox)</option>
                <option value="Blackboard">Blackboard Academics</option>
              </select>
            </div>

            <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-xl text-xs space-y-2.5 shadow-xs">
              <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase">
                <span>Gateway Status</span>
                <span className="font-mono text-emerald-600 font-bold">CONNECTED</span>
              </div>
              <div className="text-[11px] text-slate-500 space-y-0.5">
                <p>Last full ledger sync:</p>
                <strong className="text-slate-700 font-mono block">{lmsLastSynced} (UTC)</strong>
              </div>
              <button
                onClick={handleSyncLms}
                disabled={isSyncingLms}
                className="w-full py-2 bg-slate-900 text-white font-semibold text-xs rounded-lg transition-all hover:bg-slate-800 flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50 shadow-xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncingLms ? "animate-spin" : ""}`} />
                <span>{isSyncingLms ? "Synchronizing..." : "Force Gateway Sync"}</span>
              </button>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">Active Ingress Key</span>
              <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-lg font-mono text-[9px] text-slate-400 break-all flex justify-between items-center shadow-xs">
                <span>api_key_tiet_ob_calib_live_2026_x7923</span>
                <span className="text-[8px] font-bold uppercase text-[#E21F26] bg-red-50 border border-red-100 rounded-md px-1 shrink-0 ml-1">Live</span>
              </div>
            </div>
          </div>
        </div>

        {/* Column 3: Backup Reliability & Diagnostics */}
        <div className="bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <Database className="w-5 h-5 text-[#E21F26]" />
              <span>Reliability Controls</span>
            </h3>
            <p className="text-xs text-slate-400">Database pings, snapshots, and diagnostic logs.</p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-center text-xs">
              <div className="p-3 border border-slate-100 rounded-xl bg-slate-50/50 flex flex-col justify-center shadow-xs">
                <span className="text-slate-400 text-[9px] font-semibold uppercase tracking-wider">Uptime SLA</span>
                <strong className="text-slate-800 font-bold text-sm mt-0.5">99.98%</strong>
              </div>
              <div className="p-3 border border-slate-100 rounded-xl bg-slate-50/50 flex flex-col justify-center shadow-xs">
                <span className="text-slate-400 text-[9px] font-semibold uppercase tracking-wider">Region Ping</span>
                <strong className="text-emerald-600 font-bold text-sm mt-0.5">12 ms</strong>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[10px]">
                <span className="font-bold text-slate-400 uppercase tracking-wider">Storage Snapshots</span>
                <button
                  onClick={handleTriggerBackup}
                  disabled={isBackingUp}
                  className="text-[9px] font-bold uppercase text-[#E21F26] hover:underline flex items-center space-x-1"
                >
                  <Clock className="w-3 h-3" />
                  <span>{isBackingUp ? "Saving..." : "Snapshot"}</span>
                </button>
              </div>

              <div className="p-2.5 bg-slate-900 text-emerald-400 font-mono text-[9px] leading-relaxed rounded-xl h-32 overflow-y-auto space-y-1 shadow-xs">
                {backupLogs.map((log, i) => (
                  <p key={i}>{log}</p>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Support Ticketing Inquiries Board */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <Cpu className="w-5 h-5 text-[#E21F26]" />
            <span>Support Communications SLA Desk</span>
          </h3>
          <p className="text-xs text-slate-400">Submit, track, or resolve pending coordination questions with our developer team.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Create ticket form */}
          <div className="lg:col-span-1 space-y-3.5">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">Submit Support Case</span>
            <form onSubmit={handleCreateTicket} className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Issue / Trouble Summary</label>
                <input
                  type="text"
                  placeholder="e.g. Moodle connection timed out..."
                  value={newTicketTitle}
                  onChange={e => setNewTicketTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#E21F26] text-xs font-medium bg-slate-50/50"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">SLA Severity Grade</label>
                <select
                  value={newTicketPriority}
                  onChange={e => setNewTicketPriority(e.target.value as Ticket["priority"])}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#E21F26]"
                >
                  <option value="Low">Low (No immediate impact)</option>
                  <option value="Medium">Medium (General assistance)</option>
                  <option value="High">High (Impending syllabus deadline)</option>
                  <option value="Critical">Critical (Grade blocker)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-[#E21F26] hover:bg-red-700 text-white font-semibold uppercase text-xs rounded-lg transition-all cursor-pointer flex items-center justify-center space-x-2 shadow-xs"
              >
                <span>Submit Ticket</span>
              </button>
            </form>
          </div>

          {/* Active tickets lists */}
          <div className="lg:col-span-2 space-y-3">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">Active communications ({tickets.filter(t => t.status === "Open").length} Open)</span>
            
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {tickets.map(t => (
                <div key={t.id} className="p-4 border border-slate-150 rounded-xl bg-white hover:border-slate-200 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs shadow-xs">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-[#E21F26] text-[10px]">{t.id}</span>
                      <span className={`px-2 py-0.5 text-[9px] font-bold uppercase border rounded-full ${
                        t.priority === "Critical" ? "bg-red-50 text-red-700 border-red-100" :
                        t.priority === "High" ? "bg-amber-50 text-amber-700 border-amber-100" :
                        "bg-slate-100 text-slate-600 border-slate-200"
                      }`}>
                        {t.priority}
                      </span>
                      <span className="text-slate-400 text-[10px] font-mono">{t.timestamp}</span>
                    </div>
                    <h4 className="font-bold text-slate-800 mt-1 uppercase tracking-tight text-xs">{t.title}</h4>
                    <span className="text-slate-400 font-mono text-[10px] block">Filed by: {t.sender}</span>
                  </div>

                  <div className="flex items-center space-x-3 shrink-0">
                    {t.status === "Open" ? (
                      <button
                        onClick={() => handleResolveTicket(t.id)}
                        className="px-3 py-1.5 border border-slate-200 hover:border-green-600 hover:text-green-600 text-slate-500 text-[10px] font-bold uppercase rounded-lg transition-all cursor-pointer shadow-xs bg-white"
                      >
                        Mark Resolved
                      </button>
                    ) : (
                      <span className="px-3 py-1 bg-green-50 text-emerald-700 border border-green-100 text-[10px] font-bold uppercase rounded-full flex items-center space-x-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>RESOLVED</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

    </div>
  );
};
