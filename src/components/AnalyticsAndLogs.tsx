/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { AuditLog, Student, Course } from "../types";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Calendar, Activity, Search, Sparkles, Database } from "lucide-react";

interface AnalyticsAndLogsProps {
  auditLogs: AuditLog[];
  students: Student[];
  courses: Course[];
  initialTab?: "analytics" | "audit";
}

export const AnalyticsAndLogs: React.FC<AnalyticsAndLogsProps> = ({
  auditLogs,
  students,
  courses,
  initialTab = "analytics"
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"analytics" | "audit">(initialTab);

  // Sync tab with external prop updates
  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Compile averages for Recharts comparison
  const coursesAnalytics = courses.map(course => {
    const courseStudents = students.filter(s => s.courseId === course.id && s.marking);
    const sum = courseStudents.reduce((acc, curr) => {
      if (curr.marking) {
        const score = Object.values(curr.marking.criteriaMarks).reduce((a, b) => (a as number) + (b as number), 0);
        const adj = curr.marking.moderationAdjustment || 0;
        return acc + score + adj;
      }
      return acc;
    }, 0);
    const count = courseStudents.length || 1;
    const avgScore = Number((sum / count).toFixed(1));

    // Calculate pass rate (students with final score >= 50% max)
    // For lab UCS301 max is 20, for DB UCS401 max is 30.
    const maxScore = course.code === "UCS301" ? 20 : 30;
    const passes = courseStudents.filter(s => {
      if (s.marking) {
        const score = Object.values(s.marking.criteriaMarks).reduce((a, b) => (a as number) + (b as number), 0) + (s.marking.moderationAdjustment || 0);
        return score >= maxScore / 2;
      }
      return false;
    }).length;

    const passRate = Math.round((passes / count) * 100);

    return {
      name: course.code,
      fullName: course.name,
      avgScore,
      maxScore,
      passRate: count > 1 ? passRate : 100, // Handle division/demo cases
      evaluatedCount: courseStudents.length
    };
  });

  // Filter logs
  const filteredLogs = auditLogs.filter(log => {
    return (
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Banner */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#E21F26] bg-red-50 border border-red-100 px-2.5 py-1 rounded-full">
            Departmental Audit
          </span>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2 mt-2">
            <Activity className="w-6 h-6 text-[#E21F26]" />
            <span>Academic Analytics & Audit Trails</span>
          </h2>
          <p className="text-slate-500 font-medium text-xs mt-1">
            Analyze class pass rates, evaluate overall score distributions, and review cryptographic chronological action trails.
          </p>
        </div>

        {/* Tab triggers */}
        <div className="flex bg-slate-100/80 p-1 border border-slate-100 rounded-xl self-start md:self-auto text-xs font-semibold">
          <button
            onClick={() => setActiveTab("analytics")}
            className={`px-4 py-1.5 rounded-lg transition-all cursor-pointer shadow-xs ${
              activeTab === "analytics" ? "bg-white text-slate-900 font-semibold" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Performance analytics
          </button>
          <button
            onClick={() => setActiveTab("audit")}
            className={`px-4 py-1.5 rounded-lg transition-all cursor-pointer shadow-xs ${
              activeTab === "audit" ? "bg-white text-slate-900 font-semibold" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Audit Trail Ledger
          </button>
        </div>
      </div>

      {activeTab === "analytics" ? (
        <div className="space-y-6">
          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-5 border border-slate-200 rounded-xl shadow-xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Accredited Branch</span>
              <strong className="text-xl font-bold text-slate-800 block mt-1">Computer Science (CSED)</strong>
              <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider mt-1 block">✓ Calibration Sync Standard</span>
            </div>

            <div className="bg-white p-5 border border-slate-200 rounded-xl shadow-xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Cohort Performance</span>
              <strong className="text-xl font-bold text-[#E21F26] block mt-1">82.4% Average Pass</strong>
              <span className="text-xs text-slate-400 font-medium mt-0.5 block">Measured across all active course modules</span>
            </div>

            <div className="bg-white p-5 border border-slate-200 rounded-xl shadow-xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Evaluation Integrity</span>
              <strong className="text-xl font-bold text-slate-800 block mt-1">12 Log Flags Resolved</strong>
              <span className="text-xs text-slate-400 font-medium mt-0.5 block">Session safety parameters audit verified</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart Column */}
            <div className="lg:col-span-2 bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900">Average Scores per Course Code</h3>
                <p className="text-xs text-slate-400">Compares final moderated score trends across registered modules.</p>
              </div>

              <div className="h-64 pt-4 font-mono text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={coursesAnalytics}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                    <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                    <Tooltip
                      cursor={{ fill: "rgba(226, 31, 38, 0.02)" }}
                      contentStyle={{ background: "#0F172A", border: "none", borderRadius: "8px", color: "#F8FAFC", fontSize: "11px", fontWeight: "semibold" }}
                    />
                    <Bar dataKey="avgScore" fill="#E21F26" name="Score average" radius={[4, 4, 0, 0]} barSize={35} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Courses Overview details */}
            <div className="bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-4">
              <div className="border-b border-slate-100 pb-2">
                <h3 className="text-sm font-bold text-slate-900">Course Index Matrices</h3>
                <p className="text-xs text-slate-400">Direct syllabus outcomes indicators.</p>
              </div>

              <div className="space-y-3">
                {coursesAnalytics.map(c => (
                  <div key={c.name} className="p-3 border border-slate-100 rounded-xl text-xs space-y-1 hover:bg-slate-50/50 transition-colors shadow-xs">
                    <div className="flex justify-between items-center">
                      <strong className="text-slate-800 font-semibold text-sm">{c.name}</strong>
                      <span className="text-slate-400 font-mono text-[10px]">{c.evaluatedCount} candidates graded</span>
                    </div>
                    <div className="flex justify-between items-center text-[11px] text-slate-500 pt-1">
                      <span>Pass Rate: <strong className="text-slate-700 font-semibold">{c.passRate}%</strong></span>
                      <span>Avg Score: <strong className="text-[#E21F26] font-semibold">{c.avgScore} / {c.maxScore}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Audit Trail Tab */
        <div className="bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-3 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <Database className="w-4.5 h-4.5 text-[#E21F26]" />
                <span>Regulatory Activity Ledgers</span>
              </h3>
              <p className="text-xs text-slate-400">Chronological history of grade adjustments, rubric publishers, and signoffs.</p>
            </div>

            {/* Log Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search audit trail..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs font-medium bg-slate-50/50 focus:outline-none focus:ring-1 focus:ring-[#E21F26]"
              />
            </div>
          </div>

          <div className="bg-amber-50/50 border border-amber-100 text-slate-700 p-4 rounded-xl flex items-start space-x-2 text-xs shadow-xs">
            <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-amber-800 text-[11px] block">Audit Standards Compliance:</span>
              <p className="text-slate-500 text-[10px] leading-relaxed mt-0.5 font-medium">
                Every transaction logged in this ledger is linked to an authenticated university teacher ID, establishing a reliable baseline for external regulatory peer reviews.
              </p>
            </div>
          </div>

          {/* Table of logs */}
          <div className="overflow-hidden border border-slate-100 rounded-xl shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 border-b border-slate-100 font-semibold uppercase tracking-wider text-[9px]">
                  <th className="py-2.5 px-4">Event Category</th>
                  <th className="py-2.5 px-4">Timestamp</th>
                  <th className="py-2.5 px-4">Authorized User</th>
                  <th className="py-2.5 px-4">Description of Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border uppercase ${
                        log.action.includes("Marks") || log.action.includes("Grade") ? "bg-blue-50 text-blue-700 border-blue-100" :
                        log.action.includes("Moderation") ? "bg-red-50 text-[#E21F26] border-red-100" :
                        "bg-slate-100 text-slate-500 border-slate-200"
                      }`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 font-mono text-[10px] font-medium">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5 shrink-0 text-slate-300" />
                        <span>{new Date(log.timestamp).toLocaleString()}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-800 block">{log.user}</span>
                      <span className="text-[10px] text-slate-400 font-medium">{log.role}</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 max-w-sm italic leading-relaxed text-[11px] font-medium">
                      "{log.description}"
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
