/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  UNIVERSITY_ADMIN = "University Admin",
  DEPARTMENT_ADMIN = "Department Admin",
  COURSE_COORDINATOR = "Course Coordinator",
  EVALUATOR_FACULTY = "Evaluator/Faculty",
  MODERATOR = "Moderator",
  STUDENT = "Student",
  PLATFORM_ADMIN = "Platform Admin"
}

export interface Department {
  id: string;
  name: string; // e.g., "Computer Science & Engineering (CSED)"
  code: string; // e.g., "CSED"
  head: string;
}

export interface Course {
  id: string;
  code: string; // e.g., "UCS301"
  name: string; // e.g., "Data Structures & Algorithms"
  deptId: string;
  coordinator: string;
  semester: string;
}

export interface InstitutionInfo {
  id: string;
  name: string;
  code: string;
}

export interface RubricCriteria {
  id: string;
  title: string; // e.g., "Code Correctness"
  maxMarks: number;
  description: string;
  descriptors: {
    excellent: string; // "Flawless implementation, handles all edge cases"
    proficient: string; // "Minor syntax or logic bugs but mostly correct"
    developing: string; // "Major issues, code does not compile but logic is present"
    novice: string; // "No progress or completely incorrect approach"
  };
}

export interface Rubric {
  id: string;
  evaluationId: string;
  criteria: RubricCriteria[];
  evidenceRules: string[]; // e.g., ["GitHub Repo Link Required", "Viva Video Upload"]
}

export enum EvaluationType {
  LAB_EXAM = "Lab Exam",
  MID_SEMESTER_VIVA = "Mid-Sem Viva",
  CAPSTONE_PROJECT = "Capstone Project",
  THEORY_ASSIGNMENT = "Theory Assignment",
  TERM_REPORT = "Term Report"
}

export interface Evaluation {
  id: string;
  title: string; // e.g., "End Semester Lab Evaluation"
  courseId: string;
  type: EvaluationType;
  weightage: number; // e.g., 20%
  status: "Draft" | "Published" | "Marking" | "Moderation" | "Completed";
  secureAssessmentEnabled: boolean;
  proctoringLevel: "None" | "Low" | "Medium" | "High";
  createdAt: string;
}

export interface EvaluatorAssignment {
  id: string;
  evaluatorId: string;
  courseId: string;
  batch: string;
}

export interface Evaluator {
  id: string;
  name: string;
  email: string;
  department: string;
}

export interface IntegrityReport {
  riskScore: number; // 0-100
  focusLostCount: number;
  copyPasteAttempts: number;
  detectedDevicesCount: number;
  proctoringLogs: { timestamp: string; event: string; status: "warning" | "critical" | "info" }[];
}

export interface StudentMarking {
  criteriaMarks: Record<string, number>; // criteriaId -> score
  remarks: string;
  evidenceUrl: string;
  markedAt: string | null;
  markedBy: string | null; // evaluatorId
  moderated: boolean;
  moderationAdjustment?: number;
  moderationNotes?: string;
  moderatorId?: string;
}

export interface Student {
  id: string; // roll number, e.g., "102303045"
  name: string;
  email: string;
  batch: string; // e.g., "COE1"
  section: string; // e.g., "COE1"
  courseId: string;
  markingStatus: "Pending" | "Marked" | "Under Review" | "Finalized";
  marking?: StudentMarking;
  integrityReport?: IntegrityReport;
}

export interface AuditLog {
  id: string;
  action: string;
  timestamp: string;
  user: string;
  role: UserRole;
  description: string;
}

export interface RolePermission {
  role: UserRole;
  manageSetup: boolean;
  configureRubrics: boolean;
  markStudents: boolean;
  moderateMarks: boolean;
  viewCalibration: boolean;
  viewLogs: boolean;
  bypassProctoring: boolean;
}

export interface VersionHistoryEntry {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  timestamp: string;
  user: string;
  role: UserRole;
  summary: string;
}

export interface BackendSnapshot {
  tenantId: string;
  institution: InstitutionInfo;
  departments: Department[];
  courses: Course[];
  evaluators: Evaluator[];
  evaluations: Evaluation[];
  rubrics: Rubric[];
  students: Student[];
  evaluatorAssignments: EvaluatorAssignment[];
  rolePermissions: RolePermission[];
  auditLogs: AuditLog[];
  versionHistory: VersionHistoryEntry[];
}

export interface CourseAnalytics {
  courseId: string;
  courseCode: string;
  averageScore: number;
  passRate: number;
  evaluatedCount: number;
  maxScore: number;
}

export interface CalibrationFlag {
  evaluatorId: string;
  evaluatorName: string;
  courseId: string;
  meanScore: number;
  targetMean: number;
  deviation: number;
  markedCount: number;
  status: "ok" | "warning";
  reason: string;
}
