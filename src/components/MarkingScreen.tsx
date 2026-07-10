/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Student, Evaluation, Rubric } from "../types";
import { CheckCircle, ChevronRight, Scale } from "lucide-react";

interface MarkingScreenProps {
  students: Student[];
  evaluations: Evaluation[];
  rubrics: Rubric[];
  submitStudentMarking: (studentId: string, markingData: {
    criteriaMarks: Record<string, number>;
    remarks: string;
    evidenceUrl: string;
    markedBy: string;
  }) => void;
}

export const MarkingScreen: React.FC<MarkingScreenProps> = ({
  students,
  evaluations,
  rubrics,
  submitStudentMarking
}) => {
  const [selectedEvalId, setSelectedEvalId] = useState(evaluations[0]?.id || "");
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");

  // Scoring states
  const [criteriaMarks, setCriteriaMarks] = useState<Record<string, number>>({});
  const [remarks, setRemarks] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState("");

  const activeRubric = rubrics.find(r => r.evaluationId === selectedEvalId);
  const activeEval = evaluations.find(e => e.id === selectedEvalId);

  // Filter students enrolled in the active course
  const courseStudents = students.filter(s => s.courseId === activeEval?.courseId);

  // Automatically select the first student when course changes
  useEffect(() => {
    if (courseStudents.length > 0) {
      setSelectedStudentId(courseStudents[0].id);
    } else {
      setSelectedStudentId("");
    }
  }, [selectedEvalId]);

  // Load existing marks if already graded
  const activeStudent = students.find(s => s.id === selectedStudentId);

  useEffect(() => {
    if (activeStudent && activeStudent.marking && activeStudent.courseId === activeEval?.courseId) {
      setCriteriaMarks(activeStudent.marking.criteriaMarks);
      setRemarks(activeStudent.marking.remarks);
      setEvidenceUrl(activeStudent.marking.evidenceUrl);
    } else {
      // Initialize with zeros or empty
      const initial: Record<string, number> = {};
      activeRubric?.criteria.forEach(c => {
        initial[c.id] = c.maxMarks; // Default to max
      });
      setCriteriaMarks(initial);
      setRemarks("");
      setEvidenceUrl("");
    }
  }, [selectedStudentId, selectedEvalId]);

  const handleScoreSelect = (criteriaId: string, score: number) => {
    setCriteriaMarks(prev => ({
      ...prev,
      [criteriaId]: score
    }));
  };

  const handleSaveMarks = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedEvalId) return;

    submitStudentMarking(selectedStudentId, {
      criteriaMarks,
      remarks: remarks || "Satisfactorily evaluated.",
      evidenceUrl: evidenceUrl || "https://gitlab.thapar.edu/unlinked-workspace",
      markedBy: "eval_rahul" // Simulator placeholder
    });

    alert(`Grades logged and locked successfully for student ${activeStudent?.name}!`);
  };

  // Compute live total score
  const totalScore = Object.values(criteriaMarks).reduce((a, b) => (a as number) + (b as number), 0);
  const maxRubricScore = activeRubric?.criteria.reduce((a, b) => a + b.maxMarks, 0) || 1;

  // Determine descriptor based on score percentage
  const getDescriptorText = (criteria: any, score: number) => {
    const pct = (score / criteria.maxMarks) * 100;
    if (pct >= 90) return { title: "Excellent", text: criteria.descriptors.excellent, color: "text-green-700 bg-green-50 border-green-100" };
    if (pct >= 70) return { title: "Proficient", text: criteria.descriptors.proficient, color: "text-blue-700 bg-blue-50 border-blue-100" };
    if (pct >= 40) return { title: "Developing", text: criteria.descriptors.developing, color: "text-amber-700 bg-amber-50 border-amber-100" };
    return { title: "Novice", text: criteria.descriptors.novice, color: "text-red-700 bg-red-50 border-red-100" };
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-xs">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#E21F26] bg-red-50 border border-red-100 px-2.5 py-1 rounded-full">
          Grading Workspace
        </span>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2 mt-2">
          <Scale className="w-6 h-6 text-[#E21F26]" />
          <span>Rubric Assessment Hub</span>
        </h2>
        <p className="text-slate-500 font-medium text-xs mt-1">
          Select student submissions to grade. Clicking specific criteria rows instantly logs scores and displays performance standards.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Student Selector Sidebar */}
        <div className="lg:col-span-1 bg-white p-5 border border-slate-200 rounded-xl shadow-xs space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Active Evaluation</label>
            <select
              value={selectedEvalId}
              onChange={e => setSelectedEvalId(e.target.value)}
              className="w-full px-2.5 py-2 border border-slate-200 rounded-lg bg-white text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#E21F26]"
            >
              {evaluations.map(e => (
                <option key={e.id} value={e.id}>{e.title}</option>
              ))}
            </select>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Assigned batch ({courseStudents.length})
            </span>
            <div className="space-y-1.5 max-h-[350px] overflow-y-auto pr-1">
              {courseStudents.map(student => (
                <button
                  key={student.id}
                  onClick={() => setSelectedStudentId(student.id)}
                  className={`w-full p-2.5 rounded-xl text-left text-xs border flex items-center justify-between transition-all cursor-pointer shadow-xs ${
                    selectedStudentId === student.id
                      ? "border-[#E21F26]/30 bg-red-50/20 text-slate-900 font-semibold"
                      : "border-slate-100 hover:border-slate-200 hover:bg-slate-50/50 text-slate-600 font-medium"
                  }`}
                >
                  <div className="min-w-0">
                    <span className="block truncate font-semibold">{student.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">Roll: {student.id}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                    student.markingStatus === "Pending"
                      ? "bg-slate-50 text-slate-400 border-slate-100"
                      : "bg-green-50 text-green-700 border-green-100"
                  }`}>
                    {student.markingStatus === "Pending" ? "Pending" : "Marked"}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Rubric Evaluator Sheet Form */}
        <div className="lg:col-span-3 bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-6">
          {!activeStudent ? (
            <div className="p-12 text-center border border-dashed border-slate-200 text-slate-400 text-xs font-medium rounded-xl">
              No student records matching this course. Adjust criteria or search options.
            </div>
          ) : (
            <form onSubmit={handleSaveMarks} className="space-y-6">
              
              {/* Profile Bar */}
              <div className="bg-slate-50/50 p-4 border border-slate-150 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs shadow-xs">
                <div>
                  <span className="text-[10px] font-bold text-[#E21F26] uppercase tracking-wider block">Candidate Selection</span>
                  <h3 className="font-bold text-slate-800 text-base mt-0.5">{activeStudent.name}</h3>
                  <span className="text-slate-400 font-medium text-[11px]">Roll No: {activeStudent.id} | Batch Group: {activeStudent.batch}</span>
                </div>

                <div className="flex items-center space-x-2 bg-white p-3 border border-slate-200 rounded-xl shrink-0 text-center shadow-xs">
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider">Evaluation Score</span>
                    <span className="text-lg font-bold text-[#E21F26]">{totalScore}</span>
                    <span className="text-slate-500 font-medium"> / {maxRubricScore} Marks</span>
                  </div>
                </div>
              </div>

              {/* Rubric Criteria Rows */}
              <div className="space-y-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block border-b border-slate-100 pb-2">Evaluation Metrics Criteria</span>

                {!activeRubric || activeRubric.criteria.length === 0 ? (
                  <div className="p-8 text-center text-xs border border-dashed border-slate-200 text-slate-400 font-medium rounded-xl">
                    No rubric criteria configured. Add categories under "Course & Rubric Setup" menu.
                  </div>
                ) : (
                  activeRubric.criteria.map((crit, idx) => {
                    const currentVal = criteriaMarks[crit.id] || 0;
                    const descriptorInfo = getDescriptorText(crit, currentVal);

                    return (
                      <div key={crit.id} className="p-4 border border-slate-100 rounded-xl space-y-3.5 bg-white shadow-xs hover:border-slate-200 transition-all">
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <h4 className="text-xs font-bold text-slate-800">{idx + 1}. {crit.title}</h4>
                            <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{crit.description}</p>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-50 text-slate-600 border border-slate-100 rounded-md shrink-0">
                            Max {crit.maxMarks} Marks
                          </span>
                        </div>

                        {/* Marks selector blocks */}
                        <div className="flex flex-wrap gap-1">
                          {Array.from({ length: crit.maxMarks + 1 }).map((_, mIdx) => (
                            <button
                              type="button"
                              key={mIdx}
                              onClick={() => handleScoreSelect(crit.id, mIdx)}
                              className={`w-7 h-7 rounded-lg text-xs font-bold border transition-all cursor-pointer shadow-xs ${
                                currentVal === mIdx
                                  ? "bg-[#E21F26] text-white border-[#E21F26]"
                                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                              }`}
                            >
                              {mIdx}
                            </button>
                          ))}
                        </div>

                        {/* Descriptor Matcher Preview */}
                        <div className={`p-3 border rounded-xl text-[10px] flex items-start space-x-1.5 ${descriptorInfo.color}`}>
                          <ChevronRight className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                          <div>
                            <strong className="uppercase font-bold block mb-0.5 tracking-wider text-[9px]">{descriptorInfo.title} Standard</strong>
                            <p className="leading-relaxed font-medium">{descriptorInfo.text}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Evidence and Remarks Forms */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Evidence Repository URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://gitlab.thapar.edu/student/ucs301-avl"
                    value={evidenceUrl}
                    onChange={e => setEvidenceUrl(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#E21F26] bg-slate-50/50"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Feedback / Teacher Remarks
                  </label>
                  <input
                    type="text"
                    placeholder="Excellent implementation with proper memory deallocation."
                    value={remarks}
                    onChange={e => setRemarks(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#E21F26] bg-slate-50/50"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <button
                type="submit"
                className="w-full py-2.5 bg-[#E21F26] hover:bg-red-700 text-white font-semibold text-xs rounded-lg transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-xs uppercase tracking-wider"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Save Grades & Lock Marks Ledger</span>
              </button>

            </form>
          )}
        </div>

      </div>
    </div>
  );
};
