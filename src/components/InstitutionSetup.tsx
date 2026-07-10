/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Department, Course, RolePermission } from "../types";
import { PlusCircle, Building, BookOpen, Key, CheckCircle, ShieldAlert, Users } from "lucide-react";

interface InstitutionSetupProps {
  departments: Department[];
  courses: Course[];
  rolePermissions: RolePermission[];
  addDepartment: (dept: Omit<Department, "id">) => void;
  addCourse: (course: Omit<Course, "id">) => void;
  updateRolePermissions: (permissions: RolePermission[]) => void;
}

export const InstitutionSetup: React.FC<InstitutionSetupProps> = ({
  departments,
  courses,
  rolePermissions,
  addDepartment,
  addCourse,
  updateRolePermissions
}) => {
  // Department Form State
  const [deptName, setDeptName] = useState("");
  const [deptCode, setDeptCode] = useState("");
  const [deptHead, setDeptHead] = useState("");

  // Course Form State
  const [courseCode, setCourseCode] = useState("");
  const [courseName, setCourseName] = useState("");
  const [selectedDeptId, setSelectedDeptId] = useState("");
  const [courseCoordinator, setCourseCoordinator] = useState("");
  const [courseSem, setCourseSem] = useState("Semester 3");

  const handleTogglePermission = (roleIndex: number, field: string) => {
    const copy = [...rolePermissions];
    const target = { ...copy[roleIndex] };
    const key = field as keyof RolePermission;
    if (typeof target[key] !== "boolean") return;
    target[key] = !target[key] as never;
    copy[roleIndex] = target;
    updateRolePermissions(copy);
  };

  const handleAddDept = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptName || !deptCode || !deptHead) return;
    addDepartment({
      name: deptName,
      code: deptCode,
      head: deptHead
    });
    setDeptName("");
    setDeptCode("");
    setDeptHead("");
  };

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseCode || !courseName || !selectedDeptId || !courseCoordinator) return;
    addCourse({
      code: courseCode,
      name: courseName,
      deptId: selectedDeptId,
      coordinator: courseCoordinator,
      semester: courseSem
    });
    setCourseCode("");
    setCourseName("");
    setCourseCoordinator("");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Info */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-xs">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#E21F26] bg-red-50 border border-red-100 px-2.5 py-1 rounded-full">
          Academic Architecture
        </span>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2 mt-2">
          <Building className="w-6 h-6 text-[#E21F26]" />
          <span>Department & Syllabus Settings</span>
        </h2>
        <p className="text-slate-500 font-medium text-xs mt-1">
          Register engineering departments, catalog syllabus-eligible courses, and configure access permissions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Config Column */}
        <div className="bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <Building className="w-4.5 h-4.5 text-[#E21F26]" />
              <span>1. Department Registration</span>
            </h3>
            <p className="text-xs text-slate-400">Add colleges, schools, or academic centers.</p>
          </div>

          <form onSubmit={handleAddDept} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Code</label>
                <input
                  type="text"
                  placeholder="e.g. CSED"
                  value={deptCode}
                  onChange={e => setDeptCode(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#E21F26] focus:border-[#E21F26] text-xs font-mono bg-slate-50/50"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Head of Department (HOD)</label>
                <input
                  type="text"
                  placeholder="e.g. Dr. Maninder"
                  value={deptHead}
                  onChange={e => setDeptHead(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#E21F26] focus:border-[#E21F26] text-xs font-medium bg-slate-50/50"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Full Department Name</label>
              <input
                type="text"
                placeholder="e.g. Computer Science & Engineering"
                value={deptName}
                onChange={e => setDeptName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#E21F26] focus:border-[#E21F26] text-xs font-medium bg-slate-50/50"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-[#E21F26] text-white hover:bg-red-700 transition-all rounded-lg font-semibold text-xs tracking-wide flex items-center justify-center space-x-2 cursor-pointer shadow-xs"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Register Department</span>
            </button>
          </form>

          {/* Dept List */}
          <div className="border border-slate-100 rounded-xl overflow-hidden shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 border-b border-slate-100 font-semibold">
                  <th className="py-2.5 px-3 uppercase tracking-wider text-[10px]">Code</th>
                  <th className="py-2.5 px-3 uppercase tracking-wider text-[10px]">Department Name</th>
                  <th className="py-2.5 px-3 uppercase tracking-wider text-[10px]">HOD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {departments.map(dept => (
                  <tr key={dept.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-[#E21F26] font-mono">{dept.code}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-800">{dept.name}</td>
                    <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px]">{dept.head}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Course Onboarding Column */}
        <div className="bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <BookOpen className="w-4.5 h-4.5 text-[#E21F26]" />
              <span>2. Course Registration</span>
            </h3>
            <p className="text-xs text-slate-400">Add course syllabus records mapped to departments.</p>
          </div>

          <form onSubmit={handleAddCourse} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Course Code</label>
                <input
                  type="text"
                  placeholder="e.g. UCS301"
                  value={courseCode}
                  onChange={e => setCourseCode(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#E21F26] focus:border-[#E21F26] text-xs font-mono bg-slate-50/50"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Semester Term</label>
                <select
                  value={courseSem}
                  onChange={e => setCourseSem(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#E21F26] focus:border-[#E21F26] text-xs font-medium"
                >
                  <option value="Semester 1">Semester 1</option>
                  <option value="Semester 2">Semester 2</option>
                  <option value="Semester 3">Semester 3</option>
                  <option value="Semester 4">Semester 4</option>
                  <option value="Semester 5">Semester 5</option>
                  <option value="Semester 6">Semester 6</option>
                  <option value="Semester 7">Semester 7</option>
                  <option value="Semester 8">Semester 8</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Department Mapping</label>
                <select
                  value={selectedDeptId}
                  onChange={e => setSelectedDeptId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#E21F26] focus:border-[#E21F26] text-xs font-medium"
                  required
                >
                  <option value="">Select Dept...</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.code} - {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Lead Coordinator</label>
                <input
                  type="text"
                  placeholder="e.g. Prof. Seema"
                  value={courseCoordinator}
                  onChange={e => setCourseCoordinator(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#E21F26] focus:border-[#E21F26] text-xs font-medium bg-slate-50/50"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Full Course Name</label>
              <input
                type="text"
                placeholder="e.g. Data Structures & Algorithms"
                value={courseName}
                onChange={e => setCourseName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#E21F26] focus:border-[#E21F26] text-xs font-medium bg-slate-50/50"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-[#E21F26] text-white hover:bg-red-700 transition-all rounded-lg font-semibold text-xs tracking-wide flex items-center justify-center space-x-2 cursor-pointer shadow-xs"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Register Credit Course</span>
            </button>
          </form>

          {/* Course list */}
          <div className="border border-slate-100 rounded-xl overflow-hidden shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 border-b border-slate-100 font-semibold">
                  <th className="py-2.5 px-3 uppercase tracking-wider text-[10px]">Code</th>
                  <th className="py-2.5 px-3 uppercase tracking-wider text-[10px]">Course Title</th>
                  <th className="py-2.5 px-3 uppercase tracking-wider text-[10px]">Coordinator</th>
                  <th className="py-2.5 px-3 uppercase tracking-wider text-[10px]">Term</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {courses.map(course => (
                  <tr key={course.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-slate-800 font-mono">{course.code}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-700">{course.name}</td>
                    <td className="py-2.5 px-3 text-slate-500 font-medium">{course.coordinator}</td>
                    <td className="py-2.5 px-3 text-[#E21F26] font-semibold text-[10px]">{course.semester}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Role-Based Permissions */}
      <div className="bg-white p-6 border border-slate-200 rounded-xl shadow-xs space-y-4">
        <div className="border-b border-slate-100 pb-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <Key className="w-4.5 h-4.5 text-[#E21F26]" />
              <span>3. Role Permission Policy Mapping</span>
            </h3>
            <p className="text-xs text-slate-400">Access policies mapping and continuous evaluation governance controls.</p>
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 bg-green-50 text-green-700 border border-green-100 rounded-full flex items-center space-x-1 shadow-xs">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Policy Sync Enabled</span>
          </span>
        </div>

        <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4 flex items-start space-x-3 text-slate-700">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <span className="font-bold text-amber-800 text-[11px] block">Role Permission Sync Notice:</span> 
            <p className="font-medium text-slate-500 leading-relaxed">
              Toggling capability checkmarks alters continuous evaluation, grading, and moderation overrides instantly. Ensure strict policy compliance.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-100 rounded-xl shadow-xs">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 border-b border-slate-100 font-semibold uppercase tracking-wider text-[9px]">
                <th className="p-4">User Persona / Role</th>
                <th className="p-4 text-center">Manage Setup</th>
                <th className="p-4 text-center">Configure Rubrics</th>
                <th className="p-4 text-center">Record Marks</th>
                <th className="p-4 text-center">Moderate Grades</th>
                <th className="p-4 text-center">Calibration Charts</th>
                <th className="p-4 text-center">Access Audit Logs</th>
                <th className="p-4 text-center">Bypass Proctor Flags</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rolePermissions.map((perm, idx) => (
                <tr key={perm.role} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-4 font-semibold text-slate-800 flex items-center space-x-2 text-xs">
                    <Users className="w-4 h-4 text-slate-400" />
                    <span>{perm.role.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}</span>
                  </td>
                  <td className="p-4 text-center">
                    <input
                      type="checkbox"
                      checked={perm.manageSetup}
                      onChange={() => handleTogglePermission(idx, "manageSetup")}
                      className="w-4 h-4 rounded text-[#E21F26] border-slate-300 focus:ring-red-500 cursor-pointer"
                    />
                  </td>
                  <td className="p-4 text-center">
                    <input
                      type="checkbox"
                      checked={perm.configureRubrics}
                      onChange={() => handleTogglePermission(idx, "configureRubrics")}
                      className="w-4 h-4 rounded text-[#E21F26] border-slate-300 focus:ring-red-500 cursor-pointer"
                    />
                  </td>
                  <td className="p-4 text-center">
                    <input
                      type="checkbox"
                      checked={perm.markStudents}
                      onChange={() => handleTogglePermission(idx, "markStudents")}
                      className="w-4 h-4 rounded text-[#E21F26] border-slate-300 focus:ring-red-500 cursor-pointer"
                    />
                  </td>
                  <td className="p-4 text-center">
                    <input
                      type="checkbox"
                      checked={perm.moderateMarks}
                      onChange={() => handleTogglePermission(idx, "moderateMarks")}
                      className="w-4 h-4 rounded text-[#E21F26] border-slate-300 focus:ring-red-500 cursor-pointer"
                    />
                  </td>
                  <td className="p-4 text-center">
                    <input
                      type="checkbox"
                      checked={perm.viewCalibration}
                      onChange={() => handleTogglePermission(idx, "viewCalibration")}
                      className="w-4 h-4 rounded text-[#E21F26] border-slate-300 focus:ring-red-500 cursor-pointer"
                    />
                  </td>
                  <td className="p-4 text-center">
                    <input
                      type="checkbox"
                      checked={perm.viewLogs}
                      onChange={() => handleTogglePermission(idx, "viewLogs")}
                      className="w-4 h-4 rounded text-[#E21F26] border-slate-300 focus:ring-red-500 cursor-pointer"
                    />
                  </td>
                  <td className="p-4 text-center">
                    <input
                      type="checkbox"
                      checked={perm.bypassProctoring}
                      onChange={() => handleTogglePermission(idx, "bypassProctoring")}
                      className="w-4 h-4 rounded text-[#E21F26] border-slate-300 focus:ring-red-500 cursor-pointer"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
