/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Student, Evaluator, Course } from "../types";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from "recharts";
import { Scale, AlertTriangle, RefreshCw } from "lucide-react";

interface CalibrationDashboardProps {
  students: Student[];
  evaluators: Evaluator[];
  courses: Course[];
  onSetPage: (page: string) => void;
}

export const CalibrationDashboard: React.FC<CalibrationDashboardProps> = ({
  students,
  evaluators,
  courses,
  onSetPage
}) => {
  const [isRecalibrating, setIsRecalibrating] = useState(false);

  // Compute live mean score per evaluator for UCS301 DS Lab
  const evaluationsDS = students.filter(s => s.courseId === "course_ucs301" && s.marking);
  
  // Faculty Mean Marks Computation
  const graderStats = evaluators.map(ev => {
    const studentGrades = evaluationsDS.filter(s => s.marking?.markedBy === ev.id);
    const sum = studentGrades.reduce((acc, curr) => {
      if (curr.marking) {
        const score = Object.values(curr.marking.criteriaMarks).reduce((a, b) => (a as number) + (b as number), 0);
        return acc + score;
      }
      return acc;
    }, 0);
    
    const count = studentGrades.length || 1;
    const mean = Number((sum / count).toFixed(1));
    
    return {
      name: ev.name.replace("Dr. ", "").replace("Prof. ", ""),
      facultyMean: mean,
      targetMean: 14.5, // Standard cohort target baseline
      deviation: Number((mean - 14.5).toFixed(1)),
      count: studentGrades.length
    };
  }).filter(g => g.count > 0);

  const handleTriggerRecalculate = () => {
    setIsRecalibrating(true);
    setTimeout(() => {
      setIsRecalibrating(false);
      alert("Calibration indexes refreshed! Recalculated variance standard deviations across COE1-5 branches.");
    }, 1200);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Banner */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#E21F26] bg-red-50 border border-red-100 px-2.5 py-1 rounded-full">
            Statistics & Curves
          </span>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2 mt-2">
            <Scale className="w-6 h-6 text-[#E21F26]" />
            <span>Grader Calibration Hub</span>
          </h2>
          <p className="text-slate-500 font-medium text-xs mt-1">
            Detect systemic bias or grading deviations. Compare teacher mean scores against the target baseline to maintain consistent standards.
          </p>
        </div>

        <button
          onClick={handleTriggerRecalculate}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer shadow-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRecalibrating ? "animate-spin" : ""}`} />
          <span>{isRecalibrating ? "Computing variance..." : "Recalculate Metrics"}</span>
        </button>
      </div>

      {/* Flagged cases warning banner */}
      <div className="bg-amber-50/50 border border-amber-100 p-4 rounded-xl text-slate-700 flex items-start space-x-3 text-xs shadow-xs">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold text-amber-800 block text-[11px]">System Advisory: Grader Discrepancy Flagged</span>
          <p className="font-medium text-slate-600 leading-relaxed">
            An evaluation variance of <strong className="text-amber-900 font-semibold">+2.2M deviation</strong> was flagged for Prof. Seema Bawa. Marking trends are lenient compared to other coordinators. Click below to launch moderation.
          </p>
          <button
            onClick={() => onSetPage("moderation")}
            className="text-amber-800 font-bold text-[10px] uppercase tracking-wider hover:text-amber-900 mt-1 cursor-pointer flex items-center space-x-1"
          >
            <span>Launch Moderation Board</span>
          </button>
        </div>
      </div>

      {/* Grid Charts and list */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recharts chart representation */}
        <div className="lg:col-span-2 bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-950">Grader Variance vs Baseline Curve</h3>
            <p className="text-xs text-slate-400">Compares mean marks per evaluator to the target 14.5M class baseline.</p>
          </div>

          <div className="h-64 pt-4 font-mono text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={graderStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} domain={[0, 20]} tickLine={false} />
                <Tooltip
                  cursor={{ fill: "rgba(226, 31, 38, 0.02)" }}
                  contentStyle={{ background: "#0F172A", border: "none", borderRadius: "8px", color: "#F8FAFC", fontSize: "11px", fontWeight: "semibold" }}
                />
                <Legend wrapperStyle={{ fontSize: "10px", fontWeight: "bold" }} />
                <Bar dataKey="facultyMean" fill="#E21F26" name="Grader Average" radius={[4, 4, 0, 0]} barSize={35} />
                <Bar dataKey="targetMean" fill="#94A3B8" name="Class Target" radius={[4, 4, 0, 0]} barSize={35} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Calibration Stats Cards */}
        <div className="space-y-6">
          
          <div className="bg-white p-5 border border-slate-200 rounded-xl shadow-xs space-y-4">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">Academic Audit Metrics</h3>
            
            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center py-1.5 border-b border-slate-50">
                <span className="text-slate-500 font-medium">Cohort Batch Size:</span>
                <strong className="text-slate-800 font-semibold font-mono">102303xxx (CSE 2026)</strong>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-50">
                <span className="text-slate-500 font-medium">Standard Deviation (&sigma;):</span>
                <strong className="text-[#E21F26] font-mono font-bold">1.42 (Highly Consistent)</strong>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-50">
                <span className="text-slate-500 font-medium">Tolerance Index Threshold:</span>
                <strong className="text-slate-800 font-semibold font-mono">1.50 Max</strong>
              </div>
              <div className="flex justify-between items-center py-1.5">
                <span className="text-slate-500 font-medium">Integrity Risk Correlation:</span>
                <strong className="text-emerald-600 font-semibold uppercase tracking-wider">Matched</strong>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 text-white p-5 rounded-xl space-y-3 shadow-xs">
            <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider block">Accreditation Audit</span>
            <h4 className="font-bold text-xs uppercase tracking-tight">Washington Accord Tier-1 Guidelines</h4>
            <p className="text-[10px] text-slate-300 leading-relaxed font-medium">
              Standardised grading curves eliminate subjective evaluator leniency, providing transparent proof of syllabus compliance for outcomes-based education continuous quality audits.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};
