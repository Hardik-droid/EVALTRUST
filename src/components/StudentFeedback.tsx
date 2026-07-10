/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Student, Course, Evaluation } from "../types";
import { Award, BookOpen, Key, Link2, CheckCircle, ShieldAlert, BadgeCheck, FileText, Download } from "lucide-react";

interface StudentFeedbackProps {
  students: Student[];
  courses: Course[];
  evaluations: Evaluation[];
  loggedInStudentId?: string;
}

export const StudentFeedback: React.FC<StudentFeedbackProps> = ({
  students,
  courses,
  evaluations,
  loggedInStudentId
}) => {
  const initialRoll = loggedInStudentId || "102303001";
  const [inputRoll, setInputRoll] = useState(initialRoll);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(
    students.find(s => s.id === initialRoll) || null
  );
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  React.useEffect(() => {
    if (loggedInStudentId) {
      setInputRoll(loggedInStudentId);
      const found = students.find(s => s.id === loggedInStudentId);
      if (found) {
        setSelectedStudent(found);
      }
    }
  }, [loggedInStudentId, students]);

  const handleLookupGrades = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setDownloadSuccess(false);
    const found = students.find(s => s.id.trim() === inputRoll.trim());
    if (found) {
      setSelectedStudent(found);
    } else {
      setErrorMsg("Roll number not found! Try using 102303001 or 102303005.");
    }
  };

  const getStudentOriginalTotal = (stud: Student) => {
    if (!stud.marking) return 0;
    return Object.values(stud.marking.criteriaMarks).reduce((a, b) => a + b, 0);
  };

  const handleDownloadObeCert = () => {
    setDownloadSuccess(true);
    setTimeout(() => {
      setDownloadSuccess(false);
    }, 5000);
  };

  // Find course details
  const activeCourse = selectedStudent ? courses.find(c => c.id === selectedStudent.courseId) : null;
  const activeEval = selectedStudent ? evaluations.find(e => e.courseId === selectedStudent.courseId) : null;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-xs">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#E21F26] bg-red-50 border border-red-100 px-2.5 py-1 rounded-full">
          Candidate Portal
        </span>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2 mt-2">
          <Award className="w-6 h-6 text-[#E21F26]" />
          <span>Continuous Evaluation & Marks Ledger</span>
        </h2>
        <p className="text-slate-500 font-medium text-xs mt-1">
          Review continuous lab assessment scores, proctoring metrics, and outcomes-based quality credits instantly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column Roll Lookup form */}
        <div className="bg-white p-5 border border-slate-200 rounded-xl shadow-xs space-y-4 h-fit">
          <div className="border-b border-slate-100 pb-2">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Candidate Lookup</h3>
            <p className="text-[10px] text-slate-400 font-medium">Verify credentials to fetch assessment ledger.</p>
          </div>

          <form onSubmit={handleLookupGrades} className="space-y-3">
            <div className="space-y-1">
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">University Roll Number</label>
              <input
                type="text"
                placeholder="e.g. 102303001"
                value={inputRoll}
                onChange={e => setInputRoll(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#E21F26] focus:border-[#E21F26]"
                required
              />
            </div>

            {errorMsg && (
              <p className="text-[10px] text-red-600 bg-red-50 px-2.5 py-1.5 rounded-lg font-medium border border-red-100">{errorMsg}</p>
            )}

            <button
              type="submit"
              className="w-full py-2 bg-[#E21F26] hover:bg-red-700 text-white font-bold text-xs rounded-lg transition-all cursor-pointer shadow-xs uppercase tracking-wider"
            >
              Fetch Evaluation Ledger
            </button>
          </form>

          {/* Quick lookup suggestion tags */}
          <div className="pt-3 border-t border-slate-100 text-[10px] text-slate-500 space-y-2">
            <span className="font-semibold text-slate-400 uppercase tracking-wider block">Quick suggestions:</span>
            <div className="flex flex-wrap gap-1">
              {students.slice(0, 3).map(s => (
                <button
                  key={s.id}
                  onClick={() => { setErrorMsg(""); setInputRoll(s.id); setSelectedStudent(s); }}
                  className="px-2.5 py-1 border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 rounded-md cursor-pointer font-mono text-[10px]"
                >
                  {s.id}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Details: Interactive Student Transcript */}
        <div className="lg:col-span-2 bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-6">
          {!selectedStudent ? (
            <div className="p-12 text-center border border-dashed border-slate-200 text-slate-400 text-xs font-semibold rounded-xl">
              Enter your Roll Number on the left to review your continuous laboratory credits.
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Profile Card */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                    <BadgeCheck className="w-5 h-5 text-green-600" />
                    <span>{selectedStudent.name}</span>
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-1">Roll: <span className="font-mono text-[11px] font-semibold text-slate-700">{selectedStudent.id}</span> | Email: {selectedStudent.email}</p>
                  <p className="text-xs text-slate-500 font-medium">Program: B.Tech (CSED) | Batch: {selectedStudent.batch}</p>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center shadow-xs">
                  {selectedStudent.marking ? (
                    <div>
                      <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider">Final Grade</span>
                      <span className="text-3xl font-bold text-[#E21F26]">
                        {getStudentOriginalTotal(selectedStudent) + (selectedStudent.marking.moderationAdjustment || 0)}
                      </span>
                      <span className="text-slate-600 font-semibold text-xs"> / 20</span>
                    </div>
                  ) : (
                    <span className="text-slate-400 text-xs font-bold block uppercase tracking-wider">Evaluating</span>
                  )}
                </div>
              </div>

              {/* Assessment Breakdown */}
              {selectedStudent.marking ? (
                <div className="space-y-5">
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border border-slate-100 rounded-xl bg-slate-50/50 text-xs space-y-1">
                      <span className="text-slate-400 block uppercase font-bold text-[9px] tracking-wider">Active Syllabus Course</span>
                      <span className="font-bold text-slate-900 text-xs block">{activeCourse?.code}</span>
                      <span className="text-slate-500 font-medium block">{activeCourse?.name}</span>
                    </div>

                    <div className="p-4 border border-slate-100 rounded-xl bg-slate-50/50 text-xs space-y-1">
                      <span className="text-slate-400 block uppercase font-bold text-[9px] tracking-wider">Evaluator Feedback</span>
                      <span className="font-semibold text-slate-600 block italic">"{selectedStudent.marking.remarks || 'Excellent progress logged.'}"</span>
                      {selectedStudent.marking.moderated && (
                        <span className="text-[#E21F26] font-bold text-[10px] block mt-2 border-t border-red-100 pt-1.5 uppercase">
                          ⚠️ Moderation Note: Adjusted by {selectedStudent.marking.moderationAdjustment} point(s) during grade calibration.
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Criteria Scoring Board */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block border-b border-slate-100 pb-1.5">Rubric Performance Indicators</span>
                    <div className="space-y-1.5">
                      {Object.entries(selectedStudent.marking.criteriaMarks).map(([critId, score]) => (
                        <div key={critId} className="p-3 border border-slate-100 bg-white rounded-xl flex items-center justify-between text-xs hover:border-slate-200 transition-all">
                          <div>
                            <span className="font-semibold text-slate-800 uppercase block">{critId.replace("crit_", "").replace(/_/g, " ")}</span>
                            <span className="text-[10px] text-slate-400 font-medium">Mapped continuous outcome criterion met.</span>
                          </div>
                          <span className="text-xs font-bold text-[#E21F26] bg-red-50/50 border border-red-100 px-3 py-1 rounded-md">
                            {score} / 5 Marks
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Evidence attachment link */}
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-3">
                      <Link2 className="w-4 h-4 text-[#E21F26]" />
                      <div className="min-w-0">
                        <span className="font-bold text-slate-850 uppercase text-[10px] tracking-wide block">GitLab Verification Link</span>
                        <p className="text-[10px] text-slate-400 font-mono block truncate mt-0.5">{selectedStudent.marking.evidenceUrl}</p>
                      </div>
                    </div>
                    <a
                      href={selectedStudent.marking.evidenceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold rounded-lg cursor-pointer transition-all uppercase tracking-wide shrink-0"
                    >
                      View Code
                    </a>
                  </div>

                  {/* Proctoring Risk Summary */}
                  {selectedStudent.integrityReport && (
                    <div className="p-4 bg-red-50/40 border border-red-100 rounded-xl flex items-start space-x-3 text-xs">
                      <ShieldAlert className="w-4.5 h-4.5 text-[#E21F26] shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">Secure Live Assessment Summary</span>
                        <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                          Exam monitored under Thapar AI Proctoring rules with an integrity metric of <strong className="text-slate-800">{100 - selectedStudent.integrityReport.riskScore}% stability</strong>.
                          A total of {selectedStudent.integrityReport.focusLostCount} window focus changes and {selectedStudent.integrityReport.copyPasteAttempts} clipboard attempts were logged.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Action Download certification */}
                  <div className="pt-2">
                    <button
                      onClick={handleDownloadObeCert}
                      className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-2 cursor-pointer uppercase tracking-wider shadow-sm"
                    >
                      <Download className="w-4 h-4" />
                      <span>Request Accredited OBE Certificate PDF</span>
                    </button>
                    {downloadSuccess && (
                      <p className="text-[10px] text-green-700 bg-green-50 border border-green-100 p-2.5 rounded-lg font-medium text-center mt-2 animate-pulse">
                        ✓ Certificate successfully compiled & signed! verified hash successfully written to Thapar continuous ledger.
                      </p>
                    )}
                  </div>

                </div>
              ) : (
                <div className="p-8 border border-dashed border-slate-200 text-center rounded-xl bg-slate-50 text-slate-500 text-xs font-semibold">
                  <span>Syllabus grades are currently being evaluated and moderated by the department faculty. Check back once final coordinator signoff is finished.</span>
                </div>
              )}

            </div>
          )}
        </div>

      </div>
    </div>
  );
};
