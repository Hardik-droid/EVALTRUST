/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Evaluator, Course, EvaluatorAssignment as EvaluatorAssignmentRecord } from "../types";
import { UserPlus, Settings, CheckCircle2, AlertCircle, Link, Trash } from "lucide-react";

interface EvaluatorAssignmentProps {
  evaluators: Evaluator[];
  courses: Course[];
  assignments: EvaluatorAssignmentRecord[];
  addEvaluator: (evalItem: Omit<Evaluator, "id">) => void;
  addAssignment: (assignment: Omit<EvaluatorAssignmentRecord, "id">) => void;
  removeAssignment: (assignmentId: string) => void;
}

export const EvaluatorAssignment: React.FC<EvaluatorAssignmentProps> = ({
  evaluators,
  courses,
  assignments,
  addEvaluator,
  addAssignment,
  removeAssignment
}) => {
  // Evaluator Creation Form
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newDept, setNewDept] = useState("CSED");

  // Allocation Form
  const [selectedEvaluatorId, setSelectedEvaluatorId] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [targetBatch, setTargetBatch] = useState("COE1");

  const handleRegisterEvaluator = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail) return;

    addEvaluator({
      name: newName,
      email: newEmail,
      department: newDept
    });

    setNewName("");
    setNewEmail("");
  };

  const handleCreateMapping = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvaluatorId || !selectedCourseId) return;

    // Check if mapping already exists
    const exists = assignments.some(
      m => m.evaluatorId === selectedEvaluatorId && m.courseId === selectedCourseId && m.batch === targetBatch
    );

    if (exists) {
      alert("This faculty is already assigned to evaluate this specific course batch!");
      return;
    }

    addAssignment({
      evaluatorId: selectedEvaluatorId,
      courseId: selectedCourseId,
      batch: targetBatch
    });
  };

  const handleRemoveMapping = (mapId: string) => {
    removeAssignment(mapId);
  };

  // Batches list template
  const THAPAR_BATCHES = ["COE1", "COE2", "COE3", "COE4", "COE5", "CSBS", "ECE1", "ECE2", "BT1"];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-xs">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#E21F26] bg-red-50 border border-red-100 px-2.5 py-1 rounded-full">
          Faculty Allocations
        </span>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2 mt-2">
          <Link className="w-6 h-6 text-[#E21F26]" />
          <span>Faculty & Batch Mapping</span>
        </h2>
        <p className="text-slate-500 font-medium text-xs mt-1">
          Register faculty profiles and map them to specific student lab batches for seamless automated routing of evaluations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Faculty Onboarding */}
        <div className="bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <UserPlus className="w-4.5 h-4.5 text-[#E21F26]" />
              <span>1. Register Faculty Profile</span>
            </h3>
            <p className="text-xs text-slate-400">Add teaching assistants or evaluators.</p>
          </div>

          <form onSubmit={handleRegisterEvaluator} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Full Name</label>
              <input
                type="text"
                placeholder="e.g. Dr. Rajesh Pathak"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#E21F26] focus:border-[#E21F26] text-xs font-medium bg-slate-50/50"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Email Address (@thapar.edu)</label>
              <input
                type="email"
                placeholder="e.g. rajesh.p@thapar.edu"
                value={newEmail}
                onChange={e => setNewEmail(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#E21F26] focus:border-[#E21F26] text-xs font-medium bg-slate-50/50"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Host Department</label>
              <select
                value={newDept}
                onChange={e => setNewDept(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#E21F26] focus:border-[#E21F26] text-xs font-semibold"
              >
                <option value="CSED">CSED (Computer Science)</option>
                <option value="ECED">ECED (Electronics)</option>
                <option value="MED">MED (Mechanical)</option>
                <option value="BTD">BTD (Biotechnology)</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-[#E21F26] text-white hover:bg-red-700 transition-all rounded-lg font-semibold text-xs tracking-wide flex items-center justify-center space-x-2 cursor-pointer shadow-xs"
            >
              <UserPlus className="w-4 h-4" />
              <span>Onboard Faculty</span>
            </button>
          </form>

          {/* Evaluator List Panel */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Registered Faculty Roster</span>
            <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
              {evaluators.map(ev => (
                <div key={ev.id} className="p-3 border border-slate-100 flex items-center justify-between text-xs hover:border-slate-200 hover:bg-slate-50/50 transition-all rounded-xl shadow-xs">
                  <div>
                    <span className="font-semibold text-slate-800 block">{ev.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">{ev.email}</span>
                  </div>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-red-50 text-[#E21F26] rounded-md border border-red-100 shadow-xs">
                    {ev.department}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center & Right Column: Mapping */}
        <div className="lg:col-span-2 bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <Settings className="w-4.5 h-4.5 text-[#E21F26]" />
              <span>2. Map Evaluator to Lab Batch</span>
            </h3>
            <p className="text-xs text-slate-400">Map specific teacher profiles to course sections and student batch tags.</p>
          </div>

          <form onSubmit={handleCreateMapping} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-slate-50/50 border border-slate-100 rounded-xl items-end">
            <div>
              <label className="block text-[9px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Select Evaluator</label>
              <select
                value={selectedEvaluatorId}
                onChange={e => setSelectedEvaluatorId(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#E21F26]"
                required
              >
                <option value="">Select Faculty...</option>
                {evaluators.map(ev => (
                  <option key={ev.id} value={ev.id}>{ev.name} ({ev.department})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Target Course</label>
              <select
                value={selectedCourseId}
                onChange={e => setSelectedCourseId(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#E21F26]"
                required
              >
                <option value="">Select Course...</option>
                {courses.map(cr => (
                  <option key={cr.id} value={cr.id}>{cr.code} - {cr.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Student Batch / Group</label>
              <select
                value={targetBatch}
                onChange={e => setTargetBatch(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#E21F26]"
              >
                {THAPAR_BATCHES.map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="py-1.5 bg-[#E21F26] text-white hover:bg-red-700 font-semibold text-xs rounded-lg transition-all cursor-pointer h-9 flex items-center justify-center space-x-1.5 shadow-xs"
            >
              <Link className="w-3.5 h-3.5" />
              <span>Link Allocation</span>
            </button>
          </form>

          {/* Table of active mappings */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Active Allocations</span>
              <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">Total: {assignments.length}</span>
            </div>

            <div className="overflow-hidden border border-slate-100 rounded-xl shadow-xs">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 border-b border-slate-100 font-semibold uppercase tracking-wider text-[9px]">
                    <th className="py-2.5 px-4">Faculty Evaluator</th>
                    <th className="py-2.5 px-4">Subject Course</th>
                    <th className="py-2.5 px-4 text-center">Batch Group</th>
                    <th className="py-2.5 px-4 text-center">Calibration</th>
                    <th className="py-2.5 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assignments.map(map => {
                    const teacher = evaluators.find(ev => ev.id === map.evaluatorId);
                    const course = courses.find(cr => cr.id === map.courseId);
                    return (
                      <tr key={map.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4 font-semibold text-slate-800 flex items-center space-x-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"></span>
                          <span>{teacher?.name || "Dr. Rajiv Sharma"}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-slate-800 font-mono text-[11px]">{course?.code}</span>
                          <span className="text-[10px] text-slate-400 font-medium block max-w-xs truncate">{course?.name}</span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="inline-block px-2.5 py-0.5 text-[10px] font-bold font-mono bg-slate-100 text-slate-700 rounded-md">
                            {map.batch}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="inline-flex items-center space-x-1 text-[9px] text-green-700 font-bold uppercase tracking-wider bg-green-50 px-2 py-0.5 rounded-full border border-green-100">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Active Sync</span>
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => handleRemoveMapping(map.id)}
                            className="p-1 hover:bg-red-50 text-slate-400 hover:text-[#E21F26] rounded-md transition-colors cursor-pointer"
                            title="Remove Allocation"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Quick alert panel */}
            <div className="bg-amber-50/50 border border-amber-100 text-slate-700 p-4 rounded-xl flex items-start space-x-2">
              <AlertCircle className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
              <div className="text-xs space-y-1">
                <span className="font-bold text-amber-800 block text-[11px]">Syllabus Grading Requirement:</span>
                <p className="font-medium text-slate-500 leading-relaxed">
                  Evaluators allocated to course batches grade student submissions strictly aligned to active rubric schemes. The system cross-verifies class averages against overall curves to protect evaluation fairness.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
