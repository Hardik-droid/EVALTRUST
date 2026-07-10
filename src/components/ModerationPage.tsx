/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Student, Evaluator } from "../types";
import { ShieldCheck, CheckCircle2, Ban } from "lucide-react";

interface ModerationPageProps {
  students: Student[];
  evaluators: Evaluator[];
  applyModerationAdjustment: (studentId: string, adjustment: number, notes: string, moderatorId: string) => void;
  flagForReview: (studentId: string, notes: string) => void;
}

export const ModerationPage: React.FC<ModerationPageProps> = ({
  students,
  evaluators,
  applyModerationAdjustment,
  flagForReview
}) => {
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    students.find(s => s.markingStatus === "Under Review")?.id || students.find(s => s.marking)?.id || ""
  );

  // Moderation form state
  const [adjustment, setAdjustment] = useState(0);
  const [moderationNotes, setModerationNotes] = useState("");
  const [selectedModeratorId, setSelectedModeratorId] = useState("eval_meenakshi");

  const activeStudent = students.find(s => s.id === selectedStudentId);

  const handleApplyModeration = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !activeStudent) return;

    applyModerationAdjustment(
      selectedStudentId,
      Number(adjustment),
      moderationNotes || "Adjusted score based on calibration board review.",
      selectedModeratorId
    );

    alert(`Moderation applied successfully for ${activeStudent.name}! Score adjusted by ${adjustment >= 0 ? "+" : ""}${adjustment} marks.`);
    setAdjustment(0);
    setModerationNotes("");
  };

  const handleFlagReview = () => {
    if (!selectedStudentId || !activeStudent) return;
    flagForReview(selectedStudentId, "Flagged for standard calibration committee audit.");
    alert(`Flagged ${activeStudent.name} (Roll: ${selectedStudentId}) for committee review.`);
  };

  // Get student's current mark total
  const getStudentOriginalTotal = (stud: Student) => {
    if (!stud.marking) return 0;
    return Object.values(stud.marking.criteriaMarks).reduce((a, b) => a + b, 0);
  };

  // Filter students who are graded
  const gradedStudents = students.filter(s => s.marking);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-xs">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#E21F26] bg-red-50 border border-red-100 px-2.5 py-1 rounded-full">
          Moderator Panel
        </span>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2 mt-2">
          <ShieldCheck className="w-6 h-6 text-[#E21F26]" />
          <span>Moderation Control Board</span>
        </h2>
        <p className="text-slate-500 font-medium text-xs mt-1">
          Review contested student marks or high-variance evaluator batches. Apply positive or negative calibration offsets and log audit notes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left List of cases to moderate */}
        <div className="bg-white p-5 border border-slate-200 rounded-xl shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-2">
            <h3 className="text-sm font-bold text-slate-800">Flagged Grades Ledger</h3>
            <p className="text-xs text-slate-400">Graded students awaiting final moderator audit signoff.</p>
          </div>

          <div className="space-y-2.5 max-h-[400px] overflow-y-auto pr-1">
            {gradedStudents.map(student => {
              const origTotal = getStudentOriginalTotal(student);
              const isModerated = student.marking?.moderated;
              const adjValue = student.marking?.moderationAdjustment || 0;
              const finalTotal = origTotal + adjValue;

              return (
                <div
                  key={student.id}
                  onClick={() => setSelectedStudentId(student.id)}
                  className={`p-3 border text-xs cursor-pointer transition-all rounded-xl shadow-xs ${
                    selectedStudentId === student.id
                      ? "border-[#E21F26]/30 bg-red-50/20 font-semibold text-slate-900"
                      : "border-slate-100 hover:bg-slate-50/50 text-slate-600"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-semibold text-slate-800 block">{student.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">Roll: {student.id} | Batch: {student.batch}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border uppercase ${
                      student.markingStatus === "Under Review" ? "bg-amber-50 text-amber-700 border-amber-100" :
                      student.markingStatus === "Finalized" ? "bg-green-50 text-green-700 border-green-100" :
                      "bg-blue-50 text-blue-700 border-blue-100"
                    }`}>
                      {student.markingStatus}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 text-[10px] text-slate-400 font-medium uppercase">
                    <span>Grader Score: <strong className="text-slate-800 font-semibold">{origTotal}M</strong></span>
                    {isModerated ? (
                      <span className="text-[#E21F26] font-semibold">
                        Final: {finalTotal}M ({adjValue >= 0 ? "+" : ""}{adjValue})
                      </span>
                    ) : (
                      <span className="text-slate-300 font-medium">No offsets</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Details & Moderation Form */}
        <div className="lg:col-span-2 bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-6">
          {!activeStudent || !activeStudent.marking ? (
            <div className="p-12 text-center border border-dashed border-slate-200 text-slate-400 text-xs font-medium rounded-xl">
              Select a graded student record from the ledger to apply offsets or launch reviews.
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Profile Card */}
              <div className="bg-slate-50/50 p-4 border border-slate-150 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs shadow-xs">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Reviewing Candidate</span>
                  <h3 className="font-bold text-slate-800 text-base mt-0.5">{activeStudent.name}</h3>
                  <p className="text-slate-400 font-medium">Roll: {activeStudent.id} | Email: {activeStudent.email}</p>
                </div>

                <div className="flex items-center space-x-3 bg-white p-3 border border-slate-200 rounded-xl text-center shadow-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Assigned Score</span>
                    <span className="text-lg font-bold text-slate-800">{getStudentOriginalTotal(activeStudent)} Marks</span>
                  </div>
                </div>
              </div>

              {/* Assessment detail stats */}
              <div className="p-4 border border-slate-100 rounded-xl space-y-3.5 bg-white text-xs shadow-xs">
                <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block border-b border-slate-100 pb-2">Grading Criteria breakdown</span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {Object.entries(activeStudent.marking.criteriaMarks).map(([critId, val]) => (
                    <div key={critId} className="bg-slate-50/50 p-2.5 border border-slate-100 rounded-lg text-[11px] font-semibold">
                      <span className="text-slate-400 block font-bold uppercase tracking-wider text-[9px] truncate">{critId.replace("crit_", "").replace(/_/g, " ")}</span>
                      <strong className="text-slate-700 text-xs mt-0.5 block">{val} Marks</strong>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-slate-100">
                  <span className="font-bold text-slate-500 uppercase text-[9px] tracking-wider block">Assigned Feedback:</span>
                  <p className="text-slate-600 italic mt-1 text-xs">"{activeStudent.marking.remarks}"</p>
                </div>
              </div>

              {/* Moderation Actions Form */}
              <form onSubmit={handleApplyModeration} className="space-y-4 pt-4 border-t border-slate-100">
                <span className="text-xs font-bold text-[#E21F26] uppercase tracking-wider block">Apply Calibration Overrides</span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Select Lead Moderator</label>
                    <select
                      value={selectedModeratorId}
                      onChange={e => setSelectedModeratorId(e.target.value)}
                      className="w-full px-2.5 py-2 border border-slate-200 rounded-lg bg-white text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#E21F26]"
                    >
                      {evaluators.map(ev => (
                        <option key={ev.id} value={ev.id}>{ev.name} ({ev.department})</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Score Adjustment Delta</label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="range"
                        min="-10"
                        max="10"
                        value={adjustment}
                        onChange={e => setAdjustment(Number(e.target.value))}
                        className="flex-1 accent-[#E21F26]"
                      />
                      <span className={`w-16 text-center font-bold font-mono text-xs py-1 rounded-lg border shrink-0 shadow-xs ${
                        adjustment > 0 ? "bg-green-50 border-green-200 text-green-700" :
                        adjustment < 0 ? "bg-red-50 border-red-200 text-[#E21F26]" : "bg-slate-50 border-slate-100 text-slate-500"
                      }`}>
                        {adjustment >= 0 ? "+" : ""}{adjustment} M
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Moderation Audit Reason / Notes (Required)</label>
                  <textarea
                    placeholder="Provide detailed calibration notes explaining the adjusted delta..."
                    value={moderationNotes}
                    onChange={e => setModerationNotes(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#E21F26] bg-slate-50/50 h-20"
                    required
                  />
                </div>

                <div className="flex gap-4 pt-2">
                  <button
                    type="button"
                    onClick={handleFlagReview}
                    className="flex-1 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-semibold text-xs rounded-lg transition-all cursor-pointer flex items-center justify-center space-x-1 shadow-xs"
                  >
                    <Ban className="w-4 h-4 text-slate-400" />
                    <span>Flag & Delay Signoff</span>
                  </button>

                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-[#E21F26] hover:bg-red-700 text-white font-semibold text-xs rounded-lg transition-all cursor-pointer flex items-center justify-center space-x-1 shadow-xs uppercase tracking-wider"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Publish Adjusted Score</span>
                  </button>
                </div>
              </form>

            </div>
          )}
        </div>

      </div>
    </div>
  );
};
