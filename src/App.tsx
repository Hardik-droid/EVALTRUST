/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { useAppState } from "./state";
import { UserRole } from "./types";
import { LandingPage } from "./components/LandingPage";
import { InstitutionSetup } from "./components/InstitutionSetup";
import { EvaluationCreation } from "./components/EvaluationCreation";
import { EvaluatorAssignment } from "./components/EvaluatorAssignment";
import { StudentSubmissions } from "./components/StudentSubmissions";
import { MarkingScreen } from "./components/MarkingScreen";
import { EvaluatorDashboard } from "./components/EvaluatorDashboard";
import { CalibrationDashboard } from "./components/CalibrationDashboard";
import { ModerationPage } from "./components/ModerationPage";
import { StudentFeedback } from "./components/StudentFeedback";
import { AnalyticsAndLogs } from "./components/AnalyticsAndLogs";

import {
  Building,
  BookOpen,
  Settings,
  Link,
  Users,
  Scale,
  ShieldCheck,
  Award,
  Database,
  ArrowLeftRight,
  LogOut,
  HelpCircle,
  TrendingUp,
  RefreshCw,
  LayoutDashboard,
  CheckCircle,
  Compass,
  FileSpreadsheet,
  LifeBuoy,
  ChevronLeft,
  ChevronRight,
  SkipForward,
  Lock,
  CheckCircle2
} from "lucide-react";

import { PlatformSupport } from "./components/PlatformSupport";

// Define Role-Based Access Control page gate mapping based on Page 2
const isPageAllowed = (pageId: string, role: UserRole): boolean => {
  switch (role) {
    case UserRole.UNIVERSITY_ADMIN:
      return true; // University Admin has full access to govern all stages
      
    case UserRole.DEPARTMENT_ADMIN:
      return [
        "setup", "evaluation", "rubric", "assignment", "submissions", 
        "marking", "dashboard", "analytics", "permissions", 
        "student_transcript"
      ].includes(pageId);
      
    case UserRole.COURSE_COORDINATOR:
      return [
        "evaluation", "rubric", "assignment", "submissions", 
        "marking", "dashboard", "student_transcript"
      ].includes(pageId);
      
    case UserRole.EVALUATOR_FACULTY:
      return [
        "submissions", "marking", "dashboard", "student_transcript"
      ].includes(pageId);
      
    case UserRole.MODERATOR:
      return [
        "calibration", "moderation", "integrity_results", "audit"
      ].includes(pageId);
      
    case UserRole.STUDENT:
      return ["student_transcript"].includes(pageId);
      
    case UserRole.PLATFORM_ADMIN:
      return ["setup", "audit", "permissions", "platform_support"].includes(pageId);
      
    default:
      return false;
  }
};

// Defined linear step sequence representing the complete academic cycle
const WIZARD_STEPS = [
  { id: "setup", label: "1. University Setup", desc: "Configure schools & branches", pageId: "setup" },
  { id: "evaluation", label: "2. Evaluation Weightage", desc: "Syllabus schemes & rubrics", pageId: "evaluation" },
  { id: "assignment", label: "3. Faculty Mapping", desc: "Map evaluators to batches", pageId: "assignment" },
  { id: "submissions", label: "4. Submissions Ledger", desc: "Student lists & focus logs", pageId: "submissions" },
  { id: "marking", label: "5. Rubric Marking", desc: "Live evaluation panel", pageId: "marking" },
  { id: "dashboard", label: "6. Evaluator Dashboard", desc: "Class grade curves", pageId: "dashboard" },
  { id: "calibration", label: "7. Calibration Board", desc: "Resolve grader variances", pageId: "calibration" },
  { id: "moderation", label: "8. Moderation Page", desc: "Override flagged grades", pageId: "moderation" },
  { id: "student_transcript", label: "9. Feedback Portal", desc: "Transcripts & audits", pageId: "student_transcript" },
  { id: "platform_support", label: "10. Support Diagnostics", desc: "Platform SLA Desk & Logs", pageId: "platform_support" }
];

const getStepIndexForPage = (pageId: string): number => {
  switch (pageId) {
    case "setup":
    case "permissions":
      return 0;
    case "evaluation":
    case "rubric":
      return 1;
    case "assignment":
      return 2;
    case "submissions":
    case "proctoring":
    case "integrity_results":
      return 3;
    case "marking":
      return 4;
    case "dashboard":
      return 5;
    case "calibration":
      return 6;
    case "moderation":
      return 7;
    case "student_transcript":
      return 8;
    case "platform_support":
    case "analytics":
    case "audit":
      return 9;
    default:
      return 5; // default to Dashboard
  }
};

export default function App() {
  const state = useAppState();
  const [showPortal, setShowPortal] = useState(false);
  const [activePage, setActivePage] = useState("dashboard"); // default dashboard page
  const [viewMode, setViewMode] = useState<"guided" | "classic">("guided");
  const [skippedSteps, setSkippedSteps] = useState<string[]>([]);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  // Sidebar navigation options grouped by conceptual blocks (exactly matching Page 4 Architecture)
  const navigationItems = [
    {
      group: "INSTITUTION SETUP",
      items: [
        { id: "setup", label: "University & Depts", icon: Building, desc: "Add schools & branches" },
      ]
    },
    {
      group: "EVALUATION WORKSPACE",
      items: [
        { id: "evaluation", label: "Evaluation Setup", icon: Settings, desc: "Syllabus mark weightage" },
        { id: "rubric", label: "Rubric Criteria Builder", icon: FileSpreadsheet, desc: "Define performance metrics" },
        { id: "assignment", label: "Evaluator Assignment", icon: Link, desc: "Map faculty to batches" },
        { id: "marking", label: "Rubric Marking Screen", icon: Scale, desc: "Evaluate student code live" },
        { id: "dashboard", label: "Evaluator Dashboard", icon: LayoutDashboard, desc: "Class grade curves" }
      ]
    },
    {
      group: "GOVERNANCE & ANALYTICS",
      items: [
        { id: "calibration", label: "Calibration Dashboard", icon: ArrowLeftRight, desc: "Grader variance audits" },
        { id: "moderation", label: "Moderation Page", icon: ShieldCheck, desc: "Override flagged grades" },
        { id: "audit", label: "Cryptographic Audit Trail", icon: Database, desc: "Chronological ledger" },
        { id: "analytics", label: "Department Analytics", icon: TrendingUp, desc: "Branch comparison matrices" }
      ]
    },
    {
      group: "STUDENT & ADMIN",
      items: [
        { id: "student_transcript", label: "Student Feedback Portal", icon: Award, desc: "Self transcript lookup" },
        { id: "integrity_results", label: "Integrity Results & Logs", icon: ShieldCheck, desc: "Student blur alerts" },
        { id: "permissions", label: "Admin Permissions", icon: ShieldCheck, desc: "Access level controls" },
        { id: "platform_support", label: "Platform Support & SLA", icon: LifeBuoy, desc: "System diagnostics" }
      ]
    }
  ];

  // Synchronize active page when simulation role shifts to prevent illegal view accesses
  useEffect(() => {
    if (!isPageAllowed(activePage, state.currentRole)) {
      // Find the first authorized page for the selected role
      let foundPage = "student_transcript";
      for (const group of navigationItems) {
        const allowedItem = group.items.find(item => isPageAllowed(item.id, state.currentRole));
        if (allowedItem) {
          foundPage = allowedItem.id;
          break;
        }
      }
      setActivePage(foundPage);
    }
  }, [state.currentRole]);

  // Guided Wizard Step Management Handlers
  const currentStepIndex = getStepIndexForPage(activePage);
  const currentStep = WIZARD_STEPS[currentStepIndex];

  const handleNextStep = () => {
    const currentStepId = WIZARD_STEPS[currentStepIndex].id;
    // Mark as completed if not skipped
    if (!skippedSteps.includes(currentStepId)) {
      setCompletedSteps(prev => {
        if (prev.includes(currentStepId)) return prev;
        return [...prev, currentStepId];
      });
    }
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < WIZARD_STEPS.length) {
      setActivePage(WIZARD_STEPS[nextIndex].pageId);
    } else {
      alert("Congratulations! You have completed the entire continuous evaluation cycle in the EvalTrust Guided Wizard.");
    }
  };

  const handlePrevStep = () => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      setActivePage(WIZARD_STEPS[prevIndex].pageId);
    }
  };

  const handleSkipStep = () => {
    const currentStepId = WIZARD_STEPS[currentStepIndex].id;
    setSkippedSteps(prev => {
      if (prev.includes(currentStepId)) return prev;
      return [...prev, currentStepId];
    });
    setCompletedSteps(prev => prev.filter(id => id !== currentStepId));
    
    // Auto-advance
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < WIZARD_STEPS.length) {
      setActivePage(WIZARD_STEPS[nextIndex].pageId);
    }
  };

  const handleUnskipStep = () => {
    const currentStepId = WIZARD_STEPS[currentStepIndex].id;
    setSkippedSteps(prev => prev.filter(id => id !== currentStepId));
    setCompletedSteps(prev => {
      if (prev.includes(currentStepId)) return prev;
      return [...prev, currentStepId];
    });
  };

  const getProgressPercentage = () => {
    const processedCount = WIZARD_STEPS.filter(step => 
      completedSteps.includes(step.id) || skippedSteps.includes(step.id)
    ).length;
    return Math.round((processedCount / WIZARD_STEPS.length) * 100);
  };

  // Derive logged in student roll number if active role is Student
  const rollMatch = state.currentUser.match(/\d+/);
  const loggedInStudentId = state.currentRole === UserRole.STUDENT && rollMatch ? rollMatch[0] : undefined;

  // If we are on public landing page mode, render it
  if (!showPortal) {
    return (
      <LandingPage
        currentRole={state.currentRole}
        setCurrentRole={state.setCurrentRole}
        currentUser={state.currentUser}
        setCurrentUser={state.setCurrentUser}
        onEnterPortal={() => {
          setShowPortal(true);
          // Auto-set page to first allowed page for current simulation role
          let foundPage = "dashboard";
          for (const group of navigationItems) {
            const allowedItem = group.items.find(item => isPageAllowed(item.id, state.currentRole));
            if (allowedItem) {
              foundPage = allowedItem.id;
              break;
            }
          }
          setActivePage(foundPage);
        }}
        onSetPage={(page) => {
          setShowPortal(true);
          setActivePage(page);
        }}
      />
    );
  }

  const renderActiveComponent = () => {
    switch (activePage) {
      case "setup":
      case "permissions":
        return (
          <InstitutionSetup
            departments={state.departments}
            courses={state.courses}
            rolePermissions={state.rolePermissions}
            addDepartment={state.addDepartment}
            addCourse={state.addCourse}
            updateRolePermissions={state.updateRolePermissions}
          />
        );
      case "evaluation":
      case "rubric":
        return (
          <EvaluationCreation
            evaluations={state.evaluations}
            courses={state.courses}
            rubrics={state.rubrics}
            addEvaluation={state.addEvaluation}
            updateEvaluationStatus={state.updateEvaluationStatus}
            saveRubric={state.saveRubric}
          />
        );
      case "assignment":
        return (
          <EvaluatorAssignment
            evaluators={state.evaluators}
            courses={state.courses}
            assignments={state.evaluatorAssignments}
            addEvaluator={state.addEvaluator}
            addAssignment={state.addEvaluatorAssignment}
            removeAssignment={state.removeEvaluatorAssignment}
          />
        );
      case "submissions":
      case "proctoring":
      case "integrity_results":
        return (
          <StudentSubmissions
            students={state.students}
            courses={state.courses}
            evaluations={state.evaluations}
            importBulkStudents={state.importBulkStudents}
            toggleSecureAssessment={state.toggleSecureAssessment}
            logAction={state.logAction}
          />
        );
      case "marking":
        return (
          <MarkingScreen
            students={state.students}
            evaluations={state.evaluations}
            rubrics={state.rubrics}
            submitStudentMarking={state.submitStudentMarking}
          />
        );
      case "dashboard":
        return (
          <EvaluatorDashboard
            students={state.students}
            evaluations={state.evaluations}
            courses={state.courses}
          />
        );
      case "calibration":
        return (
          <CalibrationDashboard
            students={state.students}
            evaluators={state.evaluators}
            courses={state.courses}
            onSetPage={setActivePage}
          />
        );
      case "moderation":
        return (
          <ModerationPage
            students={state.students}
            evaluators={state.evaluators}
            applyModerationAdjustment={state.applyModerationAdjustment}
            flagForReview={state.flagForReview}
          />
        );
      case "student_transcript":
        return (
          <StudentFeedback
            students={state.students}
            courses={state.courses}
            evaluations={state.evaluations}
            loggedInStudentId={loggedInStudentId}
          />
        );
      case "analytics":
        return (
          <AnalyticsAndLogs
            auditLogs={state.auditLogs}
            students={state.students}
            courses={state.courses}
            initialTab="analytics"
          />
        );
      case "audit":
        return (
          <AnalyticsAndLogs
            auditLogs={state.auditLogs}
            students={state.students}
            courses={state.courses}
            initialTab="audit"
          />
        );
      case "platform_support":
        return <PlatformSupport />;
      default:
        return (
          <EvaluatorDashboard
            students={state.students}
            evaluations={state.evaluations}
            courses={state.courses}
          />
        );
    }
  };

  const renderWorkspaceContent = () => {
    const isCurrentStepSkipped = viewMode === "guided" && skippedSteps.includes(currentStep?.id);
    const isCurrentStepAllowed = isPageAllowed(activePage, state.currentRole);

    if (isCurrentStepSkipped) {
      return (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-xl mx-auto text-center space-y-5 my-12 shadow-sm animate-fade-in">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
            <SkipForward className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-full">
              Optional Step
            </span>
            <h3 className="text-xl font-bold text-slate-800 tracking-tight">
              {currentStep?.label.substring(3)} Bypassed
            </h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              This feature has been marked as skipped. You can bypass this stage in the continuous evaluation cycle or reactivate it anytime to configure its parameters.
            </p>
          </div>
          <button
            onClick={handleUnskipStep}
            className="px-5 py-2.5 bg-[#E21F26] hover:bg-red-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-xs uppercase tracking-wider"
          >
            Enable & Activate Feature
          </button>
        </div>
      );
    }

    if (!isCurrentStepAllowed) {
      return (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-xl mx-auto text-center space-y-5 my-12 shadow-sm animate-fade-in">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto text-[#E21F26]">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#E21F26] bg-red-50 border border-red-100 px-2.5 py-1 rounded-full">
              Role Restricted Step
            </span>
            <h3 className="text-xl font-bold text-slate-800 tracking-tight">
              {currentStep?.label.substring(3)} Locked
            </h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              This continuous evaluation stage requires the authorized clearance of:
            </p>
            <div className="flex flex-wrap gap-1.5 justify-center py-2">
              {Object.values(UserRole).filter(role => isPageAllowed(currentStep?.pageId, role)).map(role => (
                <span key={role} className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 border border-slate-200 rounded-md text-slate-600 uppercase tracking-wide">
                  {role.replace(/_/g, " ")}
                </span>
              ))}
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              You are currently simulating <strong>{state.currentRole.replace(/_/g, " ")}</strong>. Shift your role in the <strong>Role Simulator</strong> bar at the top, or click <strong>Skip Step</strong> to bypass this check!
            </p>
          </div>
          <div className="flex gap-3 justify-center pt-2">
            <button
              onClick={handleSkipStep}
              className="px-5 py-2 text-slate-600 hover:bg-slate-100 font-bold text-xs rounded-xl transition-all cursor-pointer border border-slate-200 shadow-xs"
            >
              Skip Step
            </button>
          </div>
        </div>
      );
    }

    return renderActiveComponent();
  };

  return (
    <div id="portal_app" className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 selection:bg-[#E21F26]/10">
      
      {/* Top Banner Role-Adaptability Bar */}
      <div className="bg-slate-900 text-slate-200 text-xs px-4 py-3 flex flex-col md:flex-row items-center justify-between gap-3 border-b border-slate-850 shadow-sm">
        <div className="flex items-center space-x-2">
          <span className="font-bold uppercase bg-[#E21F26] text-white px-2 py-0.5 text-[9px] tracking-wider rounded-md animate-pulse">
            Role Simulator
          </span>
          <span className="text-slate-300 font-medium text-[11px]">
            Instantly shift roles below to test how different users interact with continuous evaluations:
          </span>
        </div>

        {/* Dropdown Role Selector */}
        <div className="flex items-center space-x-2">
          <select
            value={state.currentRole}
            onChange={(e) => state.setCurrentRole(e.target.value as UserRole)}
            className="bg-slate-800 text-white font-semibold rounded-lg px-3 py-1.5 border border-slate-700 text-xs tracking-wide focus:outline-none focus:ring-1 focus:ring-[#E21F26] cursor-pointer"
          >
            {Object.values(UserRole).map((r) => (
              <option key={r} value={r}>
                {r.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())} Mode
              </option>
            ))}
          </select>
          <span className="text-slate-500 font-medium">|</span>
          <span className="text-slate-400 font-medium">Active:</span>
          <span className="font-semibold text-white tracking-wide bg-[#E21F26]/10 text-[#E21F26] px-2 py-0.5 rounded-md text-[11px]">{state.currentUser}</span>
        </div>
      </div>

      {/* Primary Workspace Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 h-16 flex items-center justify-between px-6 shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="bg-[#E21F26] text-white font-black px-2.5 py-0.5 text-lg tracking-tighter italic rounded-md">
            TIET
          </div>
          <div className="flex items-center space-x-2">
            <span className="font-bold text-lg tracking-tight text-slate-900">
              Eval<span className="text-[#E21F26]">Trust</span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-red-50 text-[#E21F26] rounded-md border border-red-100">
              Grading Workspace
            </span>
          </div>
        </div>

        {/* View Mode Toggle Switch */}
        <div className="hidden md:flex bg-slate-100 p-1 rounded-xl text-xs font-semibold border border-slate-200">
          <button
            onClick={() => {
              setViewMode("guided");
              setActivePage(WIZARD_STEPS[currentStepIndex].pageId);
            }}
            className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 cursor-pointer ${
              viewMode === "guided"
                ? "bg-white text-slate-900 shadow-xs font-bold"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <span>🧭 Guided Wizard</span>
          </button>
          <button
            onClick={() => setViewMode("classic")}
            className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 cursor-pointer ${
              viewMode === "classic"
                ? "bg-white text-slate-900 shadow-xs font-bold"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <span>🗂️ Classic Explorer</span>
          </button>
        </div>

        {/* System administrative actions */}
        <div className="flex items-center space-x-2 text-xs">
          <button
            onClick={state.resetToDefaults}
            className="px-3.5 py-1.5 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 transition-all rounded-lg flex items-center space-x-1.5 cursor-pointer font-medium shadow-xs"
            title="Reload baseline data template"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Reset TIET Template</span>
          </button>

          <button
            onClick={() => setShowPortal(false)}
            className="px-3.5 py-1.5 text-[#E21F26] hover:bg-red-50 transition-all rounded-lg flex items-center space-x-1.5 cursor-pointer font-medium border border-transparent"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Switch Role / Logout</span>
          </button>
        </div>
      </header>

      {/* Main Workspace layout */}
      <div className="flex-1 flex flex-col lg:flex-row">
        
        {/* Left Sidebar navigation */}
        <aside className="w-full lg:w-68 bg-white border-r border-slate-200 p-4 shrink-0 overflow-y-auto space-y-6">
          {viewMode === "guided" ? (
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-2.5 px-1 flex flex-col space-y-1">
                <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block">
                  Evaluation Stage
                </span>
                <span className="text-[9px] font-bold font-mono px-2 py-0.5 bg-red-50 text-[#E21F26] border border-red-100 rounded-md inline-block self-start">
                  Linear Sequence
                </span>
              </div>

              <div className="space-y-1">
                {WIZARD_STEPS.map((step, idx) => {
                  const isSelected = idx === currentStepIndex;
                  const isSkipped = skippedSteps.includes(step.id);
                  const isCompleted = completedSteps.includes(step.id);
                  const isAllowed = isPageAllowed(step.pageId, state.currentRole);

                  return (
                    <button
                      key={step.id}
                      onClick={() => setActivePage(step.pageId)}
                      className={`w-full px-3 py-2 text-left flex items-start space-x-3 transition-all rounded-lg cursor-pointer border ${
                        isSelected
                          ? "bg-red-50 text-[#E21F26] font-bold border-red-100/60"
                          : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      {/* Index bubble or status icon */}
                      <div className="shrink-0 mt-0.5">
                        {isSkipped ? (
                          <span className="w-5 h-5 rounded-full border border-dashed border-slate-300 bg-slate-50 text-slate-400 flex items-center justify-center font-bold font-mono text-[9px]">
                            ⊘
                          </span>
                        ) : !isAllowed ? (
                          <span className="w-5 h-5 rounded-full border border-slate-200 bg-slate-50 text-slate-400 flex items-center justify-center font-bold font-mono text-[9px]">
                            🔒
                          </span>
                        ) : isCompleted ? (
                          <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold font-mono text-[9px] shadow-xs">
                            ✓
                          </span>
                        ) : (
                          <span className={`w-5 h-5 rounded-full border flex items-center justify-center font-bold font-mono text-[9px] ${
                            isSelected ? "border-[#E21F26] text-[#E21F26] bg-[#E21F26]/5" : "border-slate-300 text-slate-500"
                          }`}>
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <span className={`text-xs block leading-tight ${isSelected ? "font-bold text-slate-900" : "font-semibold"}`}>
                          {step.label.substring(3)}
                        </span>
                        <span className="text-[10px] text-slate-400 block truncate mt-0.5">{step.desc}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Quick toggle inside sidebar for mobile / tablet as fallback */}
              <div className="pt-4 border-t border-slate-100">
                <button
                  onClick={() => setViewMode("classic")}
                  className="w-full py-2 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-700 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center justify-center space-x-1 cursor-pointer"
                >
                  <span>🗂️ Classic Sidebar</span>
                </button>
              </div>
            </div>
          ) : (
            navigationItems.map((group) => {
              const allowedItems = group.items.filter(item => isPageAllowed(item.id, state.currentRole));
              if (allowedItems.length === 0) return null;

              return (
                <div key={group.group} className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 tracking-wider block px-2.5 pb-1 uppercase">
                    {group.group}
                  </span>
                  
                  <div className="space-y-0.5">
                    {allowedItems.map((item) => {
                      const IconComp = item.icon;
                      const isSelected = activePage === item.id;
                      
                      return (
                        <button
                          key={item.id}
                          onClick={() => setActivePage(item.id)}
                          className={`w-full px-3 py-2 text-left flex items-start space-x-3 transition-all rounded-lg cursor-pointer ${
                            isSelected
                              ? "bg-red-50 text-[#E21F26] font-semibold border border-red-100"
                              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                          }`}
                        >
                          <IconComp className={`w-4 h-4 shrink-0 mt-0.5 ${isSelected ? "text-[#E21F26]" : "text-slate-400"}`} />
                          <div className="min-w-0">
                            <span className="text-xs block leading-tight font-semibold">{item.label}</span>
                            <span className="text-[10px] text-slate-400 block truncate mt-0.5">{item.desc}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </aside>

        {/* Central main content panel */}
        <main className="flex-1 p-5 sm:p-6 overflow-y-auto max-w-7xl mx-auto w-full">
          {viewMode === "guided" && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4 animate-fade-in">
              {/* Step Indicator and Title */}
              <div className="space-y-1.5 w-full md:w-auto">
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#E21F26] bg-red-50 border border-red-100 px-2.5 py-0.5 rounded-full">
                    Step {currentStepIndex + 1} of {WIZARD_STEPS.length}
                  </span>
                  {skippedSteps.includes(currentStep?.id) && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full flex items-center space-x-1">
                      <span>⊘ Skipped (Optional)</span>
                    </span>
                  )}
                  {completedSteps.includes(currentStep?.id) && !skippedSteps.includes(currentStep?.id) && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full flex items-center space-x-1">
                      <span>✓ Completed</span>
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-slate-800 tracking-tight leading-tight">
                  {currentStep?.label.substring(3)}
                </h3>
                <p className="text-slate-400 text-xs font-medium">
                  {currentStep?.desc}
                </p>
              </div>

              {/* Progress Bar & Percentage */}
              <div className="w-full md:w-48 space-y-1.5 shrink-0">
                <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <span>Wizard Progress</span>
                  <span className="text-slate-700 font-mono">{getProgressPercentage()}%</span>
                </div>
                <div className="w-full bg-slate-150 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-[#E21F26] h-full rounded-full transition-all duration-500" 
                    style={{ width: `${getProgressPercentage()}%` }}
                  />
                </div>
              </div>

              {/* Wizard Action Controls */}
              <div className="flex items-center gap-2 w-full md:w-auto justify-end shrink-0">
                <button
                  onClick={handlePrevStep}
                  disabled={currentStepIndex === 0}
                  className="px-3.5 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 transition-all rounded-lg flex items-center space-x-1 cursor-pointer font-bold text-xs shadow-xs disabled:opacity-40 disabled:hover:bg-white"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>

                {/* Skip/Unskip Button */}
                {skippedSteps.includes(currentStep?.id) ? (
                  <button
                    onClick={handleUnskipStep}
                    className="px-3.5 py-2 border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100/60 transition-all rounded-lg flex items-center space-x-1.5 cursor-pointer font-bold text-xs shadow-xs"
                  >
                    <span>Enable Step</span>
                  </button>
                ) : (
                  <button
                    onClick={handleSkipStep}
                    className="px-3.5 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-all rounded-lg flex items-center space-x-1.5 cursor-pointer font-bold text-xs shadow-xs"
                  >
                    <span>Skip Feature</span>
                  </button>
                )}

                <button
                  onClick={handleNextStep}
                  disabled={currentStepIndex === WIZARD_STEPS.length - 1}
                  className="px-3.5 py-2 bg-slate-900 text-white hover:bg-slate-800 transition-all rounded-lg flex items-center space-x-1 cursor-pointer font-bold text-xs shadow-xs disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Helpful context alert banner */}
          <div className="bg-slate-900 border border-slate-850 text-white p-4 mb-6 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs shadow-xs">
            <span className="leading-relaxed font-medium">
              💡 <strong>Accreditor View:</strong> Currently looking at <strong>{activePage.replace(/_/g, " ").toUpperCase()}</strong>. Use the Role Simulator bar above to change roles or simulate instructor/student permissions dynamically!
            </span>
            <span className="shrink-0 text-slate-400 font-mono text-[9px] bg-slate-800 px-2 py-0.5 rounded-md border border-slate-700 uppercase font-semibold">202 Term Audit</span>
          </div>

          {state.syncError && (
            <div className="bg-amber-50 border border-amber-100 text-amber-900 p-4 mb-6 rounded-xl text-xs shadow-xs">
              Backend sync warning: {state.syncError}
            </div>
          )}

          {renderWorkspaceContent()}
        </main>

      </div>
    </div>
  );
}
