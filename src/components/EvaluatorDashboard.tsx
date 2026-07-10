/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Student, Evaluation, Course } from "../types";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { CheckSquare, AlertTriangle, ListCollapse, TrendingUp, Sparkles, HelpCircle, ArrowRight, ClipboardCheck, Settings, Award } from "lucide-react";

interface EvaluatorDashboardProps {
  students: Student[];
  evaluations: Evaluation[];
  courses: Course[];
}

export const EvaluatorDashboard: React.FC<EvaluatorDashboardProps> = ({
  students,
  evaluations,
  courses
}) => {
  // Compute basic metrics for UCS301 (default)
  const courseStudents = students.filter(s => s.courseId === "course_ucs301");
  const markedStudents = courseStudents.filter(s => s.markingStatus === "Marked" || s.markingStatus === "Finalized");
  const pendingStudents = courseStudents.filter(s => s.markingStatus === "Pending");

  const totalAssigned = courseStudents.length || 1;
  const completedPct = Math.round((markedStudents.length / totalAssigned) * 100);

  // Score distribution statistics
  const scoreBuckets = [
    { range: "0-5", count: 0 },
    { range: "6-10", count: 0 },
    { range: "11-15", count: 0 },
    { range: "16-20", count: 0 }
  ];

  markedStudents.forEach(s => {
    if (s.marking) {
      const score = Object.values(s.marking.criteriaMarks).reduce((a, b) => (a as number) + (b as number), 0) as number;
      if (score <= 5) scoreBuckets[0].count++;
      else if (score <= 10) scoreBuckets[1].count++;
      else if (score <= 15) scoreBuckets[2].count++;
      else scoreBuckets[3].count++;
    }
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Friendly banner */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#E21F26] bg-red-50 border border-red-100 px-2.5 py-1 rounded-full">
            Instructor Home
          </span>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2 mt-2">
            <CheckSquare className="w-6 h-6 text-[#E21F26]" />
            <span>Evaluation Milestone Summary</span>
          </h2>
          <p className="text-slate-500 font-medium text-xs mt-1">
            Track real-time continuous evaluation, review grade distributions, and check student proctoring summaries.
          </p>
        </div>
        
        {/* Performance indicators */}
        <div className="bg-slate-900 text-white p-4 rounded-xl flex items-center space-x-4 shrink-0 shadow-xs">
          <div className="text-center">
            <span className="text-[9px] uppercase font-bold tracking-wider block text-slate-400">Marking Progress</span>
            <span className="text-lg font-bold">{completedPct}% Completed</span>
          </div>
          <div className="h-6 w-[1px] bg-slate-800"></div>
          <div className="text-center">
            <span className="text-[9px] uppercase font-bold tracking-wider block text-slate-400">Active Course</span>
            <span className="text-sm font-bold text-[#E21F26] uppercase">UCS301</span>
          </div>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 border border-slate-200 rounded-xl shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Assigned Student Roster</span>
          <strong className="text-2xl font-bold text-slate-900 mt-1 block">{courseStudents.length} Students</strong>
          <span className="text-[11px] text-slate-500 font-medium mt-1 block">UCS301 Theory & Continuous Labs COE1-3</span>
        </div>

        <div className="bg-white p-5 border border-slate-200 rounded-xl shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Grades Evaluated</span>
          <strong className="text-2xl font-bold text-[#E21F26] mt-1 block">{markedStudents.length} Students</strong>
          <div className="w-full bg-slate-100 border border-slate-200 rounded-full h-2 mt-2">
            <div className="bg-[#E21F26] h-full rounded-full transition-all duration-500" style={{ width: `${completedPct}%` }}></div>
          </div>
          <span className="text-[10px] text-slate-500 mt-1.5 block font-semibold">{completedPct}% evaluated securely</span>
        </div>

        <div className="bg-white p-5 border border-slate-200 rounded-xl shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pending Evaluations</span>
          <strong className="text-2xl font-bold text-amber-600 mt-1 block">{pendingStudents.length} Students</strong>
          <span className="text-[11px] text-slate-500 font-medium mt-1 block">Grading term deadline: July 12, 2026</span>
        </div>
      </div>

      {/* Playbook Onboarding Stepper for Teachers / Administrators */}
      <div className="bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-4">
        <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
          <HelpCircle className="w-5 h-5 text-[#E21F26]" />
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Instructor & Coordinator Quick Start Playbook</h3>
            <p className="text-xs text-slate-500 font-medium">Follow these straightforward steps to complete your continuous lab grading cycle.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-1">
          <div className="p-3 border border-slate-100 bg-slate-50/50 rounded-xl relative group hover:border-slate-200 transition-all">
            <span className="absolute top-3 right-3 text-xs font-bold text-slate-300 group-hover:text-[#E21F26]">01</span>
            <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-bold">Setup Course</span>
            <span className="block text-xs font-semibold text-slate-800 mt-1">Configure Syllabus</span>
            <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">Map branches, batches, coordinators, and active evaluation codes in the <strong>University & Depts</strong> tab.</p>
          </div>

          <div className="p-3 border border-slate-100 bg-slate-50/50 rounded-xl relative group hover:border-slate-200 transition-all">
            <span className="absolute top-3 right-3 text-xs font-bold text-slate-300 group-hover:text-[#E21F26]">02</span>
            <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-bold">Map Rubric</span>
            <span className="block text-xs font-semibold text-slate-800 mt-1">Build Evaluation Rubric</span>
            <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">Assign weights, define criteria (eg. Code correctness, documentation) under the <strong>Setup Rubric Weights</strong> tab.</p>
          </div>

          <div className="p-3 border border-slate-100 bg-slate-50/50 rounded-xl relative group hover:border-slate-200 transition-all">
            <span className="absolute top-3 right-3 text-xs font-bold text-slate-300 group-hover:text-[#E21F26]">03</span>
            <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-bold">Enter Marks</span>
            <span className="block text-xs font-semibold text-slate-800 mt-1">Submit Student Evaluations</span>
            <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">Go to <strong>Evaluator Marking Screen</strong>, choose any student, view code details, and log marked scores easily.</p>
          </div>

          <div className="p-3 border border-slate-100 bg-slate-50/50 rounded-xl relative group hover:border-slate-200 transition-all">
            <span className="absolute top-3 right-3 text-xs font-bold text-slate-300 group-hover:text-[#E21F26]">04</span>
            <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-bold">Calibration & Student view</span>
            <span className="block text-xs font-semibold text-slate-800 mt-1">Audit Deviation Curve</span>
            <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">Review class score trends and allow students to view continuous marks securely in <strong>Student Feedback Portal</strong>.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Grading distribution chart */}
        <div className="lg:col-span-2 bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-[#E21F26]" />
                <span>Marks Distribution Curve</span>
              </h3>
              <p className="text-xs text-slate-400 font-medium">Aggregated marks distribution for the active course UCS301.</p>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-red-50 text-[#E21F26] border border-red-100 rounded-md">
              Class Average: 13.8 / 20 Marks
            </span>
          </div>

          {/* Recharts visual bar chart */}
          <div className="h-60 pt-4 font-mono text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreBuckets}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="range" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: "rgba(226, 31, 38, 0.03)" }}
                  contentStyle={{ background: "#0F172A", border: "none", borderRadius: "8px", color: "#F8FAFC", fontSize: "11px", fontWeight: "semibold" }}
                />
                <Bar dataKey="count" fill="#E21F26" radius={[4, 4, 0, 0]} barSize={40} name="Students count" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pending Actions checklists */}
        <div className="bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center space-x-2">
              <ListCollapse className="w-4 h-4 text-[#E21F26]" />
              <span>Awaiting Evaluation</span>
            </h3>
            <p className="text-xs text-slate-400 font-medium">Pending grading reviews assigned to you.</p>
          </div>

          <div className="space-y-2">
            {pendingStudents.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-slate-100 text-slate-400 text-xs font-medium rounded-xl">
                🎓 Great job! All students are evaluated.
              </div>
            ) : (
              pendingStudents.map(student => (
                <div key={student.id} className="p-2.5 border border-slate-100 bg-slate-50/50 rounded-xl hover:bg-slate-50 flex items-center justify-between text-xs transition-colors">
                  <div>
                    <span className="font-semibold text-slate-800 block">{student.name}</span>
                    <span className="text-[10px] text-slate-400 mt-0.5 block">Roll: {student.id} | Batch: {student.batch}</span>
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 border border-amber-100 rounded-md">
                    Pending
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Smart suggestion banner */}
          <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl flex items-start space-x-2 text-xs">
            <Sparkles className="w-4 h-4 text-[#E21F26] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-800 text-[11px] block">Outcome-Based Education Check</span>
              <p className="text-slate-500 text-[10px] font-medium leading-relaxed mt-0.5">
                Ensure criteria scoring includes specific notes explaining student performance levels to fulfill the NAAC Continuous Quality Improvement syllabus audit.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
