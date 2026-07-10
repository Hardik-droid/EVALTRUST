/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Student, Course, Evaluation } from "../types";
import { Users, FileSpreadsheet, ShieldAlert, AlertTriangle, ArrowUpRight, Search, Ban, RefreshCw } from "lucide-react";

interface StudentSubmissionsProps {
  students: Student[];
  courses: Course[];
  evaluations: Evaluation[];
  importBulkStudents: (newList: Student[]) => void;
  toggleSecureAssessment: (id: string, enabled: boolean, proctoringLevel: Evaluation["proctoringLevel"]) => void;
  logAction: (action: string, description: string) => void;
}

export const StudentSubmissions: React.FC<StudentSubmissionsProps> = ({
  students,
  courses,
  evaluations,
  importBulkStudents,
  toggleSecureAssessment,
  logAction
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [batchFilter, setBatchFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(students[0]?.id || null);

  // Secure assessment controls form state
  const [activeEvalId, setActiveEvalId] = useState(evaluations[0]?.id || "");
  const selectedEval = evaluations.find(e => e.id === activeEvalId);

  // Spreadsheet importer template rows
  const BULK_TEMPLATE: Student[] = [
    {
      id: "102303021",
      name: "Jaspreet Singh",
      email: "jsingh_be23@thapar.edu",
      batch: "COE1",
      section: "COE1",
      courseId: "course_ucs301",
      markingStatus: "Pending",
      integrityReport: { riskScore: 10, focusLostCount: 1, copyPasteAttempts: 0, detectedDevicesCount: 0, proctoringLogs: [] }
    },
    {
      id: "102303022",
      name: "Mehak Dhillon",
      email: "mdhillon_be23@thapar.edu",
      batch: "COE2",
      section: "COE2",
      courseId: "course_ucs301",
      markingStatus: "Pending",
      integrityReport: { riskScore: 85, focusLostCount: 14, copyPasteAttempts: 9, detectedDevicesCount: 1, proctoringLogs: [
        { timestamp: "10:05", event: "Tab focus changed rapidly", status: "critical" },
        { timestamp: "10:14", event: "Secondary facial vector detected", status: "critical" }
      ]}
    },
    {
      id: "102303023",
      name: "Ramanjeet Kaur",
      email: "rkaur_be23@thapar.edu",
      batch: "CSBS",
      section: "CSBS",
      courseId: "course_ucs301",
      markingStatus: "Pending",
      integrityReport: { riskScore: 4, focusLostCount: 0, copyPasteAttempts: 0, detectedDevicesCount: 0, proctoringLogs: [] }
    }
  ];

  const handleImportTemplate = () => {
    importBulkStudents(BULK_TEMPLATE);
    alert("Onboarded 3 additional Thapar CSE students via spreadsheet simulator!");
  };

  const handleToggleSecure = (id: string, enabled: boolean, level: Evaluation["proctoringLevel"]) => {
    toggleSecureAssessment(id, enabled, level);
  };

  // Filter students
  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.id.includes(searchTerm);
    const matchesBatch = batchFilter === "ALL" || s.batch === batchFilter;
    const matchesStatus = statusFilter === "ALL" || s.markingStatus === statusFilter;
    return matchesSearch && matchesBatch && matchesStatus;
  });

  const selectedStudent = students.find(s => s.id === selectedStudentId);

  // Generate color classes for risk score badge
  const getRiskColor = (score: number) => {
    if (score >= 70) return "bg-red-50 text-red-700 border-red-200";
    if (score >= 30) return "bg-amber-50 text-amber-700 border-amber-200";
    return "bg-green-50 text-green-700 border-green-200";
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-xs">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#E21F26] bg-red-50 border border-red-100 px-2.5 py-1 rounded-full">
          Candidate Manager
        </span>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2 mt-2">
          <Users className="w-6 h-6 text-[#E21F26]" />
          <span>Student Submissions & Proctoring Control</span>
        </h2>
        <p className="text-slate-500 font-medium text-xs mt-1">
          Review continuous student lists, toggle tab-blur and copy blocks, and audit real-time candidate proctoring events.
        </p>
      </div>

      {/* Grid: Live Setup and Student Importer */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Left Column: Proctoring Setup */}
        <div className="bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <Ban className="w-4.5 h-4.5 text-[#E21F26]" />
              <span>Assessment Safety Rules</span>
            </h3>
            <p className="text-xs text-slate-400">Configure real-time safety limits per evaluation.</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Target Assessment</label>
              <select
                value={activeEvalId}
                onChange={e => setActiveEvalId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#E21F26]"
              >
                {evaluations.map(e => (
                  <option key={e.id} value={e.id}>{e.title}</option>
                ))}
              </select>
            </div>

            {selectedEval && (
              <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-xl space-y-4 text-xs shadow-xs">
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-700">Integrity Shield</span>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                    selectedEval.secureAssessmentEnabled ? "bg-red-50 text-[#E21F26] border-red-100" : "bg-slate-100 text-slate-500 border-slate-200"
                  }`}>
                    {selectedEval.secureAssessmentEnabled ? "ACTIVE" : "DISABLED"}
                  </span>
                </div>

                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-800 block">Tab Blur Monitor</span>
                      <p className="text-[10px] text-slate-400">Log app switches instantly.</p>
                    </div>
                    <span className="text-green-600 font-bold text-[10px] uppercase">Always On</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-800 block">Clipboard Blocker</span>
                      <p className="text-[10px] text-slate-400">Prevent copy-paste events.</p>
                    </div>
                    <span className={selectedEval.proctoringLevel !== "Low" ? "text-green-600 font-bold text-[10px] uppercase" : "text-slate-400 font-medium"}>
                      {selectedEval.proctoringLevel !== "Low" ? "Blocked" : "Ignored"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-800 block">Camera Proctoring</span>
                      <p className="text-[10px] text-slate-400">Identify facial deviation tags.</p>
                    </div>
                    <span className={selectedEval.proctoringLevel === "High" ? "text-green-600 font-bold text-[10px] uppercase" : "text-slate-400 font-medium"}>
                      {selectedEval.proctoringLevel === "High" ? "Active" : "Disabled"}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Secure Assessment</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleToggleSecure(selectedEval.id, false, "None")}
                      className={`px-3 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer shadow-xs ${
                        !selectedEval.secureAssessmentEnabled ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      Off
                    </button>
                    <button
                      onClick={() => handleToggleSecure(selectedEval.id, true, "High")}
                      className={`px-3 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer shadow-xs ${
                        selectedEval.secureAssessmentEnabled ? "bg-[#E21F26] text-white border-[#E21F26]" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      Strict On
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Importer Panel */}
            <div className="p-4 bg-red-50/20 border border-red-100 rounded-xl space-y-3 shadow-xs">
              <div className="flex items-center space-x-2 text-[#E21F26]">
                <FileSpreadsheet className="w-5 h-5 shrink-0" />
                <span className="font-bold text-xs uppercase tracking-wider">SSO Ingest Simulator</span>
              </div>
              <p className="text-slate-500 text-[11px] leading-relaxed">
                Add mock candidates to student batches instantly via the CSV ingestion simulation.
              </p>
              <button
                onClick={handleImportTemplate}
                className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg transition-all flex items-center justify-center space-x-1.5 cursor-pointer shadow-xs"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Simulate Bulk Ingest</span>
              </button>
            </div>
          </div>
        </div>

        {/* Center: Student List & Search Page */}
        <div className="bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <Users className="w-4.5 h-4.5 text-[#E21F26]" />
              <span>Registered Student roster</span>
            </h3>
            <p className="text-xs text-slate-400">Search and review candidates & marking logs.</p>
          </div>

          {/* Controls: Search and filter */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-2 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none focus:ring-1 focus:ring-[#E21F26]"
              />
            </div>

            <div>
              <select
                value={batchFilter}
                onChange={e => setBatchFilter(e.target.value)}
                className="w-full px-2 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#E21F26]"
              >
                <option value="ALL">All Batches</option>
                <option value="COE1">COE1</option>
                <option value="COE2">COE2</option>
                <option value="COE3">COE3</option>
                <option value="CSBS">CSBS</option>
              </select>
            </div>

            <div>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="w-full px-2 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#E21F26]"
              >
                <option value="ALL">All Grades</option>
                <option value="Pending">Pending</option>
                <option value="Marked">Marked</option>
                <option value="Under Review">Under Review</option>
                <option value="Finalized">Finalized</option>
              </select>
            </div>
          </div>

          {/* Student list table */}
          <div className="overflow-hidden border border-slate-100 rounded-xl shadow-xs max-h-[400px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 border-b border-slate-100 uppercase tracking-wider font-semibold text-[9px]">
                  <th className="py-2.5 px-3">Roll No</th>
                  <th className="py-2.5 px-3">Candidate</th>
                  <th className="py-2.5 px-3 text-center">Batch</th>
                  <th className="py-2.5 px-3 text-center">Grades</th>
                  <th className="py-2.5 px-3 text-center">Proctor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400 font-medium">No records matching filters.</td>
                  </tr>
                ) : (
                  filteredStudents.map(student => (
                    <tr
                      key={student.id}
                      onClick={() => setSelectedStudentId(student.id)}
                      className={`cursor-pointer transition-all ${
                        selectedStudentId === student.id ? "bg-red-50/20 font-semibold border-l-2 border-[#E21F26]" : "hover:bg-slate-50/50"
                      }`}
                    >
                      <td className="py-2.5 px-3 font-mono font-semibold text-[#E21F26]">{student.id}</td>
                      <td className="py-2.5 px-3 text-slate-800 font-medium truncate max-w-[110px]" title={student.name}>{student.name}</td>
                      <td className="py-2.5 px-3 text-center font-bold font-mono text-[11px] text-slate-600">{student.batch}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                          student.markingStatus === "Marked" ? "bg-blue-50 text-blue-700 border-blue-100" :
                          student.markingStatus === "Under Review" ? "bg-amber-50 text-amber-700 border-amber-100" :
                          student.markingStatus === "Finalized" ? "bg-green-50 text-green-700 border-green-100" :
                          "bg-slate-50 text-slate-400 border-slate-100"
                        }`}>
                          {student.markingStatus}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        {student.integrityReport ? (
                          <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold border ${getRiskColor(student.integrityReport.riskScore)}`}>
                            {student.integrityReport.riskScore}%
                          </span>
                        ) : (
                          <span className="text-slate-300">-</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Detailed integrity audit logs */}
        <div className="bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <ShieldAlert className="w-4.5 h-4.5 text-[#E21F26]" />
              <span>3. Candidate Security Audit</span>
            </h3>
            {selectedStudent && (
              <span className="text-[10px] font-mono text-slate-400">Roll: {selectedStudent.id}</span>
            )}
          </div>

          {!selectedStudent ? (
            <div className="p-12 text-center text-slate-400 font-medium text-xs border border-dashed border-slate-200 rounded-xl">
              Select a candidate from the roster to review session parameters.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center space-x-3 bg-slate-50/50 p-3 border border-slate-100 rounded-xl">
                <div className="w-9 h-9 bg-slate-900 text-white rounded-lg flex items-center justify-center font-bold shadow-xs">
                  {selectedStudent.name.charAt(0)}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{selectedStudent.name}</h4>
                  <p className="text-[10px] text-slate-400 font-mono">{selectedStudent.email}</p>
                </div>
              </div>

              {/* Integrity Metric Block */}
              {selectedStudent.integrityReport ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-3 text-center text-xs">
                    <div className="p-2.5 border border-slate-100 rounded-xl bg-slate-50/30">
                      <span className="text-slate-400 text-[9px] font-semibold uppercase tracking-wider block">Blurs</span>
                      <strong className="text-slate-800 font-bold text-xs block mt-0.5">{selectedStudent.integrityReport.focusLostCount} times</strong>
                    </div>
                    <div className="p-2.5 border border-slate-100 rounded-xl bg-slate-50/30">
                      <span className="text-slate-400 text-[9px] font-semibold uppercase tracking-wider block">Copy Blocks</span>
                      <strong className="text-slate-800 font-bold text-xs block mt-0.5">{selectedStudent.integrityReport.copyPasteAttempts} hits</strong>
                    </div>
                    <div className="p-2.5 border border-red-100 rounded-xl bg-red-50/20">
                      <span className="text-red-700 text-[9px] font-semibold uppercase tracking-wider block">Risk Level</span>
                      <strong className="text-[#E21F26] font-bold text-xs block mt-0.5">
                        {selectedStudent.integrityReport.riskScore >= 70 ? "CRITICAL" :
                         selectedStudent.integrityReport.riskScore >= 30 ? "SUSPICIOUS" : "SAFE"}
                      </strong>
                    </div>
                  </div>

                  {/* Proctoring Event Logs */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Real-time Session Logs</span>
                    <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
                      {selectedStudent.integrityReport.proctoringLogs.length === 0 ? (
                        <div className="p-4 border border-dashed border-slate-200 text-center text-slate-400 text-xs rounded-xl">
                          No alerts reported for this session.
                        </div>
                      ) : (
                        selectedStudent.integrityReport.proctoringLogs.map((logItem, index) => (
                          <div
                            key={index}
                            className={`p-2.5 border text-[10px] flex items-start space-x-2 rounded-lg shadow-xs ${
                              logItem.status === "critical" ? "bg-red-50 border-red-100 text-red-950" :
                              logItem.status === "warning" ? "bg-amber-50 border-amber-100 text-amber-950" :
                              "bg-slate-50 border-slate-100 text-slate-800"
                            }`}
                          >
                            <span className="font-mono font-semibold text-slate-400 mt-0.5">{logItem.timestamp}</span>
                            <div className="flex-1">
                              <p className="font-semibold">{logItem.event}</p>
                              <span className="text-[9px] font-mono text-slate-400 uppercase">Priority: {logItem.status}</span>
                            </div>
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 border border-dashed border-slate-200 text-center rounded-xl bg-slate-50/50 text-slate-400 text-xs font-medium">
                  <span>Proctoring metrics are not configured for this evaluation.</span>
                </div>
              )}

              {/* Live GitLab Link */}
              {selectedStudent.marking?.evidenceUrl && (
                <a
                  href={selectedStudent.marking.evidenceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2 bg-[#E21F26] text-white hover:bg-red-700 font-semibold text-xs rounded-lg transition-all flex items-center justify-center space-x-1.5 cursor-pointer shadow-xs"
                >
                  <span>Review Code Repository</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
