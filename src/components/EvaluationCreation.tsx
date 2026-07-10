/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Evaluation, Course, Rubric, EvaluationType } from "../types";
import { PlusCircle, FileSpreadsheet, Settings, ShieldAlert, BadgeHelp, CheckCircle, Trash2, Link2 } from "lucide-react";

interface EvaluationCreationProps {
  evaluations: Evaluation[];
  courses: Course[];
  rubrics: Rubric[];
  addEvaluation: (evalItem: Omit<Evaluation, "id" | "createdAt">) => Promise<string> | string;
  updateEvaluationStatus: (id: string, status: Evaluation["status"]) => void;
  saveRubric: (rubric: Rubric) => void;
}

export const EvaluationCreation: React.FC<EvaluationCreationProps> = ({
  evaluations,
  courses,
  rubrics,
  addEvaluation,
  updateEvaluationStatus,
  saveRubric
}) => {
  // Evaluation Form State
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [evalTitle, setEvalTitle] = useState("");
  const [evalType, setEvalType] = useState<EvaluationType>(EvaluationType.LAB_EXAM);
  const [evalWeight, setEvalWeight] = useState(20);
  const [secureProctor, setSecureProctor] = useState(false);
  const [proctorLevel, setProctorLevel] = useState<Evaluation["proctoringLevel"]>("None");

  // Selected Evaluation for Rubric Building
  const [activeEvalId, setActiveEvalId] = useState<string>(evaluations[0]?.id || "");

  // New Rubric Criteria Form State
  const [newCritTitle, setNewCritTitle] = useState("");
  const [newCritMaxMarks, setNewCritMaxMarks] = useState(10);
  const [newCritDesc, setNewCritDesc] = useState("");
  const [descExc, setDescExc] = useState("");
  const [descPro, setDescPro] = useState("");
  const [descDev, setDescDev] = useState("");
  const [descNov, setDescNov] = useState("");

  // New Evidence Rule State
  const [newRuleStr, setNewRuleStr] = useState("");

  // Handlers
  const handleCreateEval = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId || !evalTitle) return;

    const newEvalId = await addEvaluation({
      title: evalTitle,
      courseId: selectedCourseId,
      type: evalType,
      weightage: Number(evalWeight),
      status: "Draft",
      secureAssessmentEnabled: secureProctor,
      proctoringLevel: secureProctor ? proctorLevel : "None"
    });

    if (!newEvalId) return;

    // Automatically create an empty rubric shell for this evaluation
    const emptyRubric: Rubric = {
      id: `rubric_${newEvalId}`,
      evaluationId: newEvalId,
      criteria: [],
      evidenceRules: ["Mandatory PDF Submission"]
    };
    saveRubric(emptyRubric);

    setActiveEvalId(newEvalId);
    setEvalTitle("");
    setSecureProctor(false);
    setProctorLevel("None");
  };

  const activeRubric = rubrics.find(r => r.evaluationId === activeEvalId);
  const activeEval = evaluations.find(e => e.id === activeEvalId);
  const activeCourse = activeEval ? courses.find(c => c.id === activeEval.courseId) : null;

  const handleAddCriteria = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvalId || !activeRubric || !newCritTitle) return;

    const newCriteriaItem = {
      id: `crit_${Date.now()}`,
      title: newCritTitle,
      maxMarks: Number(newCritMaxMarks),
      description: newCritDesc,
      descriptors: {
        excellent: descExc || "Demonstrates perfect proficiency and handles complex scenarios.",
        proficient: descPro || "Meets primary expectations with occasional minor issues.",
        developing: descDev || "Initial steps taken but contains severe conceptual mistakes.",
        novice: descNov || "Inadequate attempt or completely incorrect approach."
      }
    };

    const updatedRubric: Rubric = {
      ...activeRubric,
      criteria: [...activeRubric.criteria, newCriteriaItem]
    };

    saveRubric(updatedRubric);

    // Reset Form
    setNewCritTitle("");
    setNewCritMaxMarks(10);
    setNewCritDesc("");
    setDescExc("");
    setDescPro("");
    setDescDev("");
    setDescNov("");
  };

  const handleRemoveCriteria = (critId: string) => {
    if (!activeRubric) return;
    const updatedRubric: Rubric = {
      ...activeRubric,
      criteria: activeRubric.criteria.filter(c => c.id !== critId)
    };
    saveRubric(updatedRubric);
  };

  const handleAddEvidenceRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRubric || !newRuleStr.trim()) return;

    const updatedRubric: Rubric = {
      ...activeRubric,
      evidenceRules: [...activeRubric.evidenceRules, newRuleStr.trim()]
    };
    saveRubric(updatedRubric);
    setNewRuleStr("");
  };

  const handleRemoveEvidenceRule = (index: number) => {
    if (!activeRubric) return;
    const rules = [...activeRubric.evidenceRules];
    rules.splice(index, 1);
    const updatedRubric: Rubric = {
      ...activeRubric,
      evidenceRules: rules
    };
    saveRubric(updatedRubric);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Panel */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-xs">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#E21F26] bg-red-50 border border-red-100 px-2.5 py-1 rounded-full">
          Curriculum Design
        </span>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2 mt-2">
          <FileSpreadsheet className="w-6 h-6 text-[#E21F26]" />
          <span>Syllabus Evaluations & Rubric Designer</span>
        </h2>
        <p className="text-slate-500 font-medium text-xs mt-1">
          Define continuous assessment schemes, toggle automated proctoring alerts, and build detailed performance descriptors.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Form: Evaluation Creation */}
        <div className="xl:col-span-1 bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <Settings className="w-4.5 h-4.5 text-[#E21F26]" />
              <span>1. Create Assessment Schema</span>
            </h3>
            <p className="text-xs text-slate-400">Add lab exams, vivas, or continuous evaluations.</p>
          </div>

          <form onSubmit={handleCreateEval} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Target Academic Course</label>
              <select
                value={selectedCourseId}
                onChange={e => setSelectedCourseId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#E21F26] focus:border-[#E21F26] text-xs font-medium"
                required
              >
                <option value="">Choose Course...</option>
                {courses.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.code} - {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Evaluation Title</label>
              <input
                type="text"
                placeholder="e.g. End-Sem Programming Lab"
                value={evalTitle}
                onChange={e => setEvalTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#E21F26] focus:border-[#E21F26] text-xs font-medium bg-slate-50/50"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Assessment Type</label>
                <select
                  value={evalType}
                  onChange={e => setEvalType(e.target.value as EvaluationType)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#E21F26] focus:border-[#E21F26] text-xs font-semibold"
                >
                  {Object.values(EvaluationType).map(t => (
                    <option key={t} value={t}>{t.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Weightage (%)</label>
                <input
                  type="number"
                  min="5"
                  max="50"
                  value={evalWeight}
                  onChange={e => setEvalWeight(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#E21F26] focus:border-[#E21F26] text-xs font-mono bg-slate-50/50"
                  required
                />
              </div>
            </div>

            {/* Secure proctoring toggle */}
            <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-slate-800">Secure Live Proctoring</span>
                  <p className="text-[9px] text-slate-400">Automated candidate environment monitoring.</p>
                </div>
                <input
                  type="checkbox"
                  checked={secureProctor}
                  onChange={e => {
                    setSecureProctor(e.target.checked);
                    if (e.target.checked) setProctorLevel("Medium");
                    else setProctorLevel("None");
                  }}
                  className="w-4 h-4 rounded text-[#E21F26] border-slate-300 focus:ring-red-500 cursor-pointer"
                />
              </div>

              {secureProctor && (
                <div className="space-y-1.5 text-xs animate-fade-in">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Sensitivity Mode</label>
                  <select
                    value={proctorLevel}
                    onChange={e => setProctorLevel(e.target.value as Evaluation["proctoringLevel"])}
                    className="w-full px-2 py-1.5 border border-slate-200 rounded-lg bg-white text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#E21F26]"
                  >
                    <option value="Low">Low (Focus Tracking)</option>
                    <option value="Medium">Medium (Focus + Copy Block)</option>
                    <option value="High">High (Strict Focus + Audio/Face)</option>
                  </select>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-[#E21F26] text-white hover:bg-red-700 transition-all rounded-lg font-semibold text-xs tracking-wide flex items-center justify-center space-x-2 cursor-pointer shadow-xs"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Publish Assessment</span>
            </button>
          </form>

          {/* Published lists */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Academic Evaluation Tiers</span>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {evaluations.map(e => {
                const c = courses.find(course => course.id === e.courseId);
                const isSelected = activeEvalId === e.id;
                return (
                  <div
                    key={e.id}
                    onClick={() => setActiveEvalId(e.id)}
                    className={`p-3.5 border text-left cursor-pointer transition-all rounded-xl ${
                      isSelected
                        ? "border-[#E21F26]/30 bg-red-50/20 shadow-xs"
                        : "border-slate-100 bg-slate-50/30 hover:border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-[#E21F26]">{c?.code || "UCS301"}</span>
                      <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-900 text-white">
                        {e.weightage}% Scale
                      </span>
                    </div>
                    <h4 className="text-xs font-semibold text-slate-800 mt-1 line-clamp-1">{e.title}</h4>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2 font-medium">
                      <span>Status: <strong className="text-slate-600">{e.status}</strong></span>
                      {e.secureAssessmentEnabled && (
                        <span className="text-[#E21F26] font-semibold flex items-center space-x-0.5 bg-red-50 px-1.5 py-0.5 rounded-full text-[9px]">
                          🛡️ {e.proctoringLevel}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Form: Rubric Designer */}
        <div className="xl:col-span-2 bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <FileSpreadsheet className="w-4.5 h-4.5 text-[#E21F26]" />
                <span>Establish Rubric Criteria</span>
              </h3>
              <p className="text-xs text-slate-400">
                Active Assessment Target: <strong className="text-[#E21F26] font-semibold">{activeEval?.title || "No selection"}</strong>
              </p>
            </div>
            {activeEval && (
              <span className="text-[10px] font-bold px-2.5 py-0.5 bg-red-50 text-[#E21F26] border border-red-100 rounded-full">
                {activeCourse?.code}
              </span>
            )}
          </div>

          {!activeEvalId ? (
            <div className="p-16 text-center border border-dashed border-slate-200 rounded-xl">
              <BadgeHelp className="w-10 h-10 mx-auto mb-2 text-slate-300 animate-bounce" />
              <span className="text-slate-400 text-xs font-semibold block">Select an assessment tier from the left sidebar list to edit criteria.</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Criteria Addition */}
              <div className="space-y-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Add New Criterion</span>
                <form onSubmit={handleAddCriteria} className="space-y-3.5 p-4 bg-slate-50/50 border border-slate-100 rounded-xl">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className="block text-[9px] font-semibold text-slate-500 uppercase mb-1">Criterion Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Code Correctness"
                        value={newCritTitle}
                        onChange={e => setNewCritTitle(e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-1 focus:ring-[#E21F26] focus:border-[#E21F26]"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-semibold text-slate-500 uppercase mb-1 text-center">Max Marks</label>
                      <input
                        type="number"
                        min="1"
                        max="50"
                        value={newCritMaxMarks}
                        onChange={e => setNewCritMaxMarks(Number(e.target.value))}
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-center font-bold focus:outline-none focus:ring-1 focus:ring-[#E21F26] focus:border-[#E21F26]"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] font-semibold text-slate-500 uppercase mb-1">Objective Criteria Description</label>
                    <textarea
                      placeholder="e.g. Verification of baseline outputs, corner cases, and efficiency parameters..."
                      value={newCritDesc}
                      onChange={e => setNewCritDesc(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white h-16 focus:outline-none focus:ring-1 focus:ring-[#E21F26] focus:border-[#E21F26]"
                    />
                  </div>

                  {/* Level Descriptors */}
                  <div className="space-y-2 border-t border-slate-100 pt-3">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Performance Standards</span>
                    
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-green-600 uppercase block">Excellent (90% - 100%)</label>
                      <input
                        type="text"
                        placeholder="e.g. Robust logic handling all complex edge test suites perfectly..."
                        value={descExc}
                        onChange={e => setDescExc(e.target.value)}
                        className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-[10px] bg-white focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-blue-600 uppercase block">Proficient (70% - 89%)</label>
                      <input
                        type="text"
                        placeholder="e.g. Core functionality checks out but misses secondary conditions..."
                        value={descPro}
                        onChange={e => setDescPro(e.target.value)}
                        className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-[10px] bg-white focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-amber-600 uppercase block">Developing (40% - 69%)</label>
                      <input
                        type="text"
                        placeholder="e.g. Syntactically valid block with major run-time logic breakdowns..."
                        value={descDev}
                        onChange={e => setDescDev(e.target.value)}
                        className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-[10px] bg-white focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-red-600 uppercase block">Novice (Under 40%)</label>
                      <input
                        type="text"
                        placeholder="e.g. Missing compiler statements or irrelevant logic entries..."
                        value={descNov}
                        onChange={e => setDescNov(e.target.value)}
                        className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-[10px] bg-white focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-1.5 bg-[#E21F26] text-white hover:bg-red-700 font-semibold text-xs rounded-lg transition-all cursor-pointer shadow-xs"
                  >
                    Add Rubric Category
                  </button>
                </form>

                {/* Evidence Rules Configuration */}
                <div className="border border-slate-150 p-4 bg-slate-50/30 space-y-3 rounded-xl">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Submission Evidence Rules</span>
                  <form onSubmit={handleAddEvidenceRule} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. GitLab Link, PDF Writeup..."
                      value={newRuleStr}
                      onChange={e => setNewRuleStr(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 border border-slate-200 text-xs bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 transition-all cursor-pointer shadow-xs"
                    >
                      Add Rule
                    </button>
                  </form>

                  <div className="flex flex-wrap gap-1">
                    {activeRubric?.evidenceRules.map((rule, index) => (
                      <span key={index} className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-red-50 border border-red-100 text-[#E21F26] text-[10px] font-medium">
                        <span>{rule}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveEvidenceRule(index)}
                          className="hover:text-red-800 cursor-pointer font-bold ml-1"
                        >
                          &times;
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Rubric Criteria Preview List */}
              <div className="space-y-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Rubric Sheet Preview</span>

                {!activeRubric || activeRubric.criteria.length === 0 ? (
                  <div className="p-12 border border-dashed border-slate-200 rounded-xl text-center text-slate-400 font-medium text-xs">
                    No criteria defined yet. Add at least one performance category on the left.
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center bg-slate-900 text-white px-4 py-2.5 rounded-xl text-xs shadow-xs">
                      <span className="font-semibold text-slate-300">Total Rubric Scale:</span>
                      <span className="font-bold text-[#E21F26] bg-white px-2.5 py-0.5 rounded-md">
                        {activeRubric.criteria.reduce((acc, c) => acc + c.maxMarks, 0)} Marks
                      </span>
                    </div>

                    <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                      {activeRubric.criteria.map((crit, index) => (
                        <div key={crit.id} className="border border-slate-100 p-4 bg-white hover:border-slate-200 transition-all relative rounded-xl shadow-xs">
                          <button
                            type="button"
                            onClick={() => handleRemoveCriteria(crit.id)}
                            className="absolute top-3 right-3 text-slate-400 hover:text-[#E21F26] transition-colors cursor-pointer"
                            title="Delete Criterion"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>

                          <div className="flex justify-between items-start pr-6">
                            <div>
                              <span className="text-xs font-semibold text-slate-800">{index + 1}. {crit.title}</span>
                              <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">{crit.description}</p>
                            </div>
                            <span className="text-[10px] font-bold text-[#E21F26] bg-red-50 border border-red-100 px-2 py-0.5 rounded-md shrink-0">
                              {crit.maxMarks} Marks
                            </span>
                          </div>

                          {/* Quick descriptors peek */}
                          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-100 text-[9px]">
                            <div className="bg-slate-50/50 p-2 border border-slate-100 rounded-lg">
                              <span className="font-bold text-green-600 block">Excellent</span>
                              <p className="text-slate-500 mt-0.5 line-clamp-1">{crit.descriptors.excellent}</p>
                            </div>
                            <div className="bg-slate-50/50 p-2 border border-slate-100 rounded-lg">
                              <span className="font-bold text-blue-600 block">Proficient</span>
                              <p className="text-slate-500 mt-0.5 line-clamp-1">{crit.descriptors.proficient}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
