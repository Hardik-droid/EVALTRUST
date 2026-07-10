/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from "react";
import {
  AuditLog,
  BackendSnapshot,
  Course,
  Department,
  Evaluation,
  Evaluator,
  EvaluatorAssignment,
  RolePermission,
  Rubric,
  Student,
  UserRole
} from "./types";
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_COURSES,
  INITIAL_DEPARTMENTS,
  INITIAL_EVALUATIONS,
  INITIAL_EVALUATOR_ASSIGNMENTS,
  INITIAL_EVALUATORS,
  INITIAL_ROLE_PERMISSIONS,
  INITIAL_RUBRICS,
  INITIAL_STUDENTS
} from "./data";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
const ROLE_STORAGE_KEY = "evaltrust_current_role";

function getDefaultUser(role: UserRole) {
  switch (role) {
    case UserRole.UNIVERSITY_ADMIN:
      return "Dr. Maninder Singh (Dean Academics)";
    case UserRole.DEPARTMENT_ADMIN:
      return "Dr. Rajesh Pathak (CSED Head)";
    case UserRole.COURSE_COORDINATOR:
      return "Dr. Rajiv Kumar (Coordinator)";
    case UserRole.EVALUATOR_FACULTY:
      return "Dr. Rahul Dev (Faculty Evaluator)";
    case UserRole.MODERATOR:
      return "Prof. Meenakshi (Lead Moderator)";
    case UserRole.STUDENT:
      return "Arjun Sharma (Roll: 102303001)";
    case UserRole.PLATFORM_ADMIN:
      return "EvalTrust Superuser";
    default:
      return "EvalTrust Operator";
  }
}

function getStoredRole() {
  const saved = localStorage.getItem(ROLE_STORAGE_KEY);
  return Object.values(UserRole).includes(saved as UserRole)
    ? (saved as UserRole)
    : UserRole.UNIVERSITY_ADMIN;
}

interface ApiPayload<T> {
  data: T;
}

async function requestSnapshot(
  path: string,
  currentUser: string,
  currentRole: UserRole,
  init?: RequestInit
) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "x-tenant-id": "default-tenant",
      "x-user-name": currentUser,
      "x-user-role": currentRole,
      ...(init?.headers || {})
    }
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error || `Backend request failed: ${response.status}`);
  }

  const payload = (await response.json()) as ApiPayload<BackendSnapshot>;
  return payload.data;
}

export function useAppState() {
  const [departments, setDepartments] = useState<Department[]>(INITIAL_DEPARTMENTS);
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [evaluators, setEvaluators] = useState<Evaluator[]>(INITIAL_EVALUATORS);
  const [evaluations, setEvaluations] = useState<Evaluation[]>(INITIAL_EVALUATIONS);
  const [rubrics, setRubrics] = useState<Rubric[]>(INITIAL_RUBRICS);
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [evaluatorAssignments, setEvaluatorAssignments] = useState<EvaluatorAssignment[]>(INITIAL_EVALUATOR_ASSIGNMENTS);
  const [rolePermissions, setRolePermissions] = useState<RolePermission[]>(INITIAL_ROLE_PERMISSIONS);
  const [currentRole, setCurrentRole] = useState<UserRole>(() => getStoredRole());
  const [currentUser, setCurrentUser] = useState<string>(() => getDefaultUser(getStoredRole()));
  const [isSyncing, setIsSyncing] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);

  const applySnapshot = (snapshot: BackendSnapshot) => {
    setDepartments(snapshot.departments);
    setCourses(snapshot.courses);
    setEvaluators(snapshot.evaluators);
    setEvaluations(snapshot.evaluations);
    setRubrics(snapshot.rubrics);
    setStudents(snapshot.students);
    setAuditLogs(snapshot.auditLogs);
    setEvaluatorAssignments(snapshot.evaluatorAssignments);
    setRolePermissions(snapshot.rolePermissions);
  };

  const syncFromServer = async () => {
    try {
      const snapshot = await requestSnapshot("/api/bootstrap", currentUser, currentRole);
      applySnapshot(snapshot);
      setSyncError(null);
    } catch (error) {
      setSyncError(error instanceof Error ? error.message : "Failed to sync backend state.");
    } finally {
      setIsSyncing(false);
    }
  };

  const runMutation = async (path: string, init?: RequestInit) => {
    try {
      const snapshot = await requestSnapshot(path, currentUser, currentRole, init);
      applySnapshot(snapshot);
      setSyncError(null);
      return snapshot;
    } catch (error) {
      setSyncError(error instanceof Error ? error.message : "Failed to sync backend state.");
      return null;
    }
  };

  useEffect(() => {
    void syncFromServer();
  }, []);

  useEffect(() => {
    localStorage.setItem(ROLE_STORAGE_KEY, currentRole);
    setCurrentUser(getDefaultUser(currentRole));
  }, [currentRole]);

  const addDepartment = async (dept: Omit<Department, "id">) => {
    await runMutation("/api/departments", {
      method: "POST",
      body: JSON.stringify(dept)
    });
  };

  const addCourse = async (course: Omit<Course, "id">) => {
    await runMutation("/api/courses", {
      method: "POST",
      body: JSON.stringify(course)
    });
  };

  const addEvaluation = async (evaluation: Omit<Evaluation, "id" | "createdAt">) => {
    const snapshot = await runMutation("/api/evaluations", {
      method: "POST",
      body: JSON.stringify(evaluation)
    });

    const created = snapshot?.evaluations
      .filter((item) => item.title === evaluation.title && item.courseId === evaluation.courseId)
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))[0];

    return created?.id || "";
  };

  const updateEvaluationStatus = async (id: string, status: Evaluation["status"]) => {
    await runMutation(`/api/evaluations/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });
  };

  const saveRubric = async (rubric: Rubric) => {
    await runMutation(`/api/rubrics/${rubric.evaluationId}`, {
      method: "PUT",
      body: JSON.stringify(rubric)
    });
  };

  const addEvaluator = async (evaluator: Omit<Evaluator, "id">) => {
    await runMutation("/api/evaluators", {
      method: "POST",
      body: JSON.stringify(evaluator)
    });
  };

  const addEvaluatorAssignment = async (assignment: Omit<EvaluatorAssignment, "id">) => {
    await runMutation("/api/assignments", {
      method: "POST",
      body: JSON.stringify(assignment)
    });
  };

  const removeEvaluatorAssignment = async (assignmentId: string) => {
    await runMutation(`/api/assignments/${assignmentId}`, {
      method: "DELETE"
    });
  };

  const updateRolePermissions = async (permissions: RolePermission[]) => {
    await runMutation("/api/permissions", {
      method: "PUT",
      body: JSON.stringify({ permissions })
    });
  };

  const assignStudentsToCourse = async (studentIds: string[], courseId: string) => {
    await runMutation("/api/students/assign-course", {
      method: "POST",
      body: JSON.stringify({ studentIds, courseId })
    });
  };

  const importBulkStudents = async (newStudentsList: Student[]) => {
    await runMutation("/api/students/import", {
      method: "POST",
      body: JSON.stringify({ students: newStudentsList })
    });
  };

  const submitStudentMarking = async (
    studentId: string,
    markingData: {
      criteriaMarks: Record<string, number>;
      remarks: string;
      evidenceUrl: string;
      markedBy: string;
    }
  ) => {
    await runMutation(`/api/students/${studentId}/marking`, {
      method: "POST",
      body: JSON.stringify(markingData)
    });
  };

  const applyModerationAdjustment = async (
    studentId: string,
    adjustment: number,
    notes: string,
    moderatorId: string
  ) => {
    await runMutation(`/api/students/${studentId}/moderation`, {
      method: "POST",
      body: JSON.stringify({ adjustment, notes, moderatorId })
    });
  };

  const flagForReview = async (studentId: string, notes: string) => {
    await runMutation(`/api/students/${studentId}/review`, {
      method: "POST",
      body: JSON.stringify({ notes })
    });
  };

  const toggleSecureAssessment = async (
    evaluationId: string,
    enabled: boolean,
    proctoringLevel: Evaluation["proctoringLevel"]
  ) => {
    await runMutation(`/api/evaluations/${evaluationId}/proctoring`, {
      method: "PATCH",
      body: JSON.stringify({ enabled, proctoringLevel })
    });
  };

  const resetToDefaults = async () => {
    const snapshot = await runMutation("/api/reset", {
      method: "POST"
    });

    if (snapshot) {
      localStorage.removeItem(ROLE_STORAGE_KEY);
      setCurrentRole(UserRole.UNIVERSITY_ADMIN);
      setCurrentUser(getDefaultUser(UserRole.UNIVERSITY_ADMIN));
    }
  };

  const logAction = async (action: string, description: string) => {
    await runMutation("/api/audit", {
      method: "POST",
      body: JSON.stringify({ action, description })
    });
  };

  return {
    departments,
    courses,
    evaluators,
    evaluations,
    rubrics,
    students,
    auditLogs,
    evaluatorAssignments,
    rolePermissions,
    currentRole,
    currentUser,
    isSyncing,
    syncError,
    setCurrentRole,
    setCurrentUser,
    addDepartment,
    addCourse,
    addEvaluation,
    updateEvaluationStatus,
    saveRubric,
    addEvaluator,
    addEvaluatorAssignment,
    removeEvaluatorAssignment,
    updateRolePermissions,
    assignStudentsToCourse,
    importBulkStudents,
    submitStudentMarking,
    applyModerationAdjustment,
    flagForReview,
    toggleSecureAssessment,
    resetToDefaults,
    logAction
  };
}
