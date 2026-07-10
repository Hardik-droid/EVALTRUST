/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { UserRole } from "../types";
import thaparLogo from "../../assets/thapar-institute-logo.png";
import { 
  ShieldCheck, 
  Award, 
  Users, 
  Lock, 
  BookOpen, 
  ArrowRight, 
  GraduationCap, 
  Building,
  KeyRound,
  CheckCircle2,
  LockKeyhole
} from "lucide-react";

interface LandingPageProps {
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  currentUser: string;
  setCurrentUser: (user: string) => void;
  onEnterPortal: () => void;
  onSetPage: (page: string) => void;
}

const TEACHER_PROFILES = [
  { role: UserRole.UNIVERSITY_ADMIN, name: "Dr. Maninder Singh (Dean Academics)" },
  { role: UserRole.DEPARTMENT_ADMIN, name: "Dr. Rajesh Pathak (CSED Head)" },
  { role: UserRole.COURSE_COORDINATOR, name: "Dr. Rajiv Kumar (Coordinator)" },
  { role: UserRole.EVALUATOR_FACULTY, name: "Dr. Rahul Dev (Faculty Evaluator)" },
  { role: UserRole.MODERATOR, name: "Prof. Meenakshi (Lead Moderator)" },
  { role: UserRole.PLATFORM_ADMIN, name: "EvalTrust Superuser" }
];

const STUDENT_PROFILES = [
  { id: "102303001", name: "Arjun Sharma (Roll: 102303001)" },
  { id: "102303002", name: "Gurpreet Singh (Roll: 102303002)" },
  { id: "102303003", name: "Rohan Verma (Roll: 102303003)" },
  { id: "102303004", name: "Ananya Iyer (Roll: 102303004)" },
  { id: "102303005", name: "Priya Sharma (Roll: 102303005)" }
];

export const LandingPage: React.FC<LandingPageProps> = ({ 
  currentRole, 
  setCurrentRole, 
  currentUser, 
  setCurrentUser, 
  onEnterPortal, 
  onSetPage 
}) => {
  // Login State
  const [selectedTeacherIndex, setSelectedTeacherIndex] = useState(2); // Default to Dr. Rajiv Kumar
  const [selectedStudentIndex, setSelectedStudentIndex] = useState(0); // Default to Arjun Sharma
  const [teacherPin, setTeacherPin] = useState("••••••••");
  const [studentPin, setStudentPin] = useState("••••••••");
  const [isTeacherLoading, setIsTeacherLoading] = useState(false);
  const [isStudentLoading, setIsStudentLoading] = useState(false);

  const handleTeacherLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsTeacherLoading(true);
    setTimeout(() => {
      const selected = TEACHER_PROFILES[selectedTeacherIndex];
      setCurrentRole(selected.role);
      setCurrentUser(selected.name);
      setIsTeacherLoading(false);
      onEnterPortal();
    }, 800);
  };

  const handleStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsStudentLoading(true);
    setTimeout(() => {
      const selected = STUDENT_PROFILES[selectedStudentIndex];
      setCurrentRole(UserRole.STUDENT);
      setCurrentUser(selected.name);
      setIsStudentLoading(false);
      // Auto transition to student transcript lookup
      onSetPage("student_transcript");
    }, 800);
  };

  return (
    <div id="login_container" className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col justify-between">
      {/* Thapar Header */}
      <nav id="login_header" className="bg-white border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <img
            src={thaparLogo}
            alt="Thapar Institute of Engineering and Technology (Deemed to be University)"
            className="h-16 w-auto object-contain"
          />
          
          <div className="hidden sm:flex items-center space-x-2 text-[10px] font-bold uppercase bg-slate-900 text-slate-200 px-3 py-1.5 rounded-lg tracking-wider">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
            <span>SECURE SSO GATEWAY</span>
          </div>
        </div>
      </nav>

      {/* Main Login Split Section */}
      <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl w-full space-y-8">
          
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-[#E21F26] uppercase tracking-widest bg-red-50 px-3 py-1 rounded-full border border-red-100">
              ACADEMIC YEAR 2026
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-950 tracking-tight">
              Eval<span className="text-[#E21F26]">Trust</span> Portal
            </h2>
            <p className="text-sm text-slate-500 font-medium max-w-lg mx-auto">
              Choose your portal role below. This continuous evaluation dashboard bridges outcome metrics directly between students and faculty.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Panel 1: Teacher / staff login */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xs hover:shadow-md transition-all">
              <div className="space-y-4">
                <div className="flex items-center space-x-3 pb-3 border-b border-slate-100">
                  <div className="p-2.5 bg-red-50 rounded-xl text-[#E21F26]">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">Educator Portal</h3>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Faculty & Admin SSO</p>
                  </div>
                </div>

                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                  Setup syllabi, create custom evaluation rubrics, assign student batches, grade lab code live, and audit calibration matrices.
                </p>

                <form onSubmit={handleTeacherLogin} className="space-y-4 pt-2">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Active Faculty / Coordinator Profile</label>
                    <select
                      value={selectedTeacherIndex}
                      onChange={(e) => setSelectedTeacherIndex(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#E21F26]/20 focus:border-[#E21F26] h-10"
                    >
                      {TEACHER_PROFILES.map((p, idx) => (
                        <option key={idx} value={idx}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Passcode / PIN</label>
                    <div className="relative">
                      <input
                        type="password"
                        value={teacherPin}
                        onChange={(e) => setTeacherPin(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#E21F26]/20 focus:border-[#E21F26] h-10"
                        placeholder="Enter 6-digit PIN"
                        required
                      />
                      <LockKeyhole className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isTeacherLoading}
                    className="w-full h-10 bg-[#E21F26] hover:bg-red-700 text-white font-semibold text-xs tracking-wide rounded-lg transition-all cursor-pointer flex items-center justify-center space-x-2 disabled:opacity-75"
                  >
                    {isTeacherLoading ? (
                      <span className="flex items-center space-x-2">
                        <span className="animate-spin text-white">⚙️</span>
                        <span>Verifying SSO Token...</span>
                      </span>
                    ) : (
                      <>
                        <span>Login as Faculty</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[9px] font-semibold text-slate-400 uppercase tracking-widest">
                <span>Access: Multi-Role Secure</span>
                <span className="text-[#E21F26]">SSO Active</span>
              </div>
            </div>

            {/* Panel 2: Student Login */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xs hover:shadow-md transition-all">
              <div className="space-y-4">
                <div className="flex items-center space-x-3 pb-3 border-b border-slate-100">
                  <div className="p-2.5 bg-slate-50 rounded-xl text-slate-700">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">Student Portal</h3>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Candidate Grade Lookup</p>
                  </div>
                </div>

                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                  Securely view continuous evaluation transcripts, grading rubrics details, continuous lab marking breakdowns, and live proctoring statuses.
                </p>

                <form onSubmit={handleStudentLogin} className="space-y-4 pt-2">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Select Student Profile</label>
                    <select
                      value={selectedStudentIndex}
                      onChange={(e) => setSelectedStudentIndex(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 h-10"
                    >
                      {STUDENT_PROFILES.map((p, idx) => (
                        <option key={idx} value={idx}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Transcript Key</label>
                    <div className="relative">
                      <input
                        type="password"
                        value={studentPin}
                        onChange={(e) => setStudentPin(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 h-10"
                        placeholder="Enter authorized candidate key"
                        required
                      />
                      <LockKeyhole className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isStudentLoading}
                    className="w-full h-10 bg-slate-950 hover:bg-[#E21F26] text-white font-semibold text-xs tracking-wide rounded-lg transition-all cursor-pointer flex items-center justify-center space-x-2 disabled:opacity-75"
                  >
                    {isStudentLoading ? (
                      <span className="flex items-center space-x-2">
                        <span className="animate-spin text-white">⚙️</span>
                        <span>Retrieving ledger...</span>
                      </span>
                    ) : (
                      <>
                        <span>Login as Student</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[9px] font-semibold text-slate-400 uppercase tracking-widest">
                <span>Access: Thapar Roll Nos Only</span>
                <span className="text-slate-900">Encrypted</span>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Split Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-[10px] font-semibold uppercase tracking-wider text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>© 2026 THAPAR INSTITUTE OF ENGINEERING & TECHNOLOGY. ALL RIGHTS RESERVED.</span>
          <div className="flex items-center space-x-4">
            <span>SLA 99.98%</span>
            <span>|</span>
            <span>Outcome-Based Education (OBE) Standard</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
