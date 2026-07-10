/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Department,
  Course,
  Evaluation,
  Rubric,
  Evaluator,
  Student,
  AuditLog,
  EvaluationType,
  UserRole,
  EvaluatorAssignment,
  RolePermission
} from "./types";

export const INITIAL_DEPARTMENTS: Department[] = [
  { id: "dept_csed", name: "Computer Science & Engineering (CSED)", code: "CSED", head: "Dr. Maninder Singh" },
  { id: "dept_eced", name: "Electronics & Communication (ECED)", code: "ECED", head: "Dr. S. S. Pattnaik" },
  { id: "dept_med", name: "Mechanical Engineering (MED)", code: "MED", head: "Dr. Tarun Kumar Bera" },
  { id: "dept_biotech", name: "Biotechnology Department (BTD)", code: "BTD", head: "Dr. Dinesh Kumar" }
];

export const INITIAL_COURSES: Course[] = [
  { id: "course_ucs301", code: "UCS301", name: "Data Structures & Algorithms", deptId: "dept_csed", coordinator: "Dr. Rajiv Kumar", semester: "Semester 3" },
  { id: "course_ucs401", code: "UCS401", name: "Database Management Systems", deptId: "dept_csed", coordinator: "Prof. Meenakshi", semester: "Semester 4" },
  { id: "course_uee001", code: "UEE001", name: "Electrical Engineering", deptId: "dept_med", coordinator: "Dr. S. K. Sood", semester: "Semester 1" },
  { id: "course_uct301", code: "UCT301", name: "Biochemistry & Genetics", deptId: "dept_biotech", coordinator: "Dr. Shalini", semester: "Semester 3" }
];

export const INITIAL_EVALUATORS: Evaluator[] = [
  { id: "eval_rajiv", name: "Dr. Rajiv Kumar", email: "rajiv.kumar@thapar.edu", department: "CSED" },
  { id: "eval_meenakshi", name: "Prof. Meenakshi", email: "meenakshi@thapar.edu", department: "CSED" },
  { id: "eval_rahul", name: "Dr. Rahul Dev", email: "rahul.dev@thapar.edu", department: "CSED" },
  { id: "eval_seema", name: "Prof. Seema Bawa", email: "seema.bawa@thapar.edu", department: "CSED" },
  { id: "eval_sanjeev", name: "Dr. Sanjeev Sood", email: "sanjeev.sood@thapar.edu", department: "MED" }
];

export const INITIAL_EVALUATIONS: Evaluation[] = [
  {
    id: "eval_ds_lab",
    title: "UCS301 End Semester Lab Evaluation",
    courseId: "course_ucs301",
    type: EvaluationType.LAB_EXAM,
    weightage: 20,
    status: "Marking",
    secureAssessmentEnabled: true,
    proctoringLevel: "High",
    createdAt: "2026-06-15T10:00:00Z"
  },
  {
    id: "eval_db_project",
    title: "UCS401 Capstone DB Project & Viva",
    courseId: "course_ucs401",
    type: EvaluationType.CAPSTONE_PROJECT,
    weightage: 30,
    status: "Moderation",
    secureAssessmentEnabled: false,
    proctoringLevel: "None",
    createdAt: "2026-06-18T14:30:00Z"
  },
  {
    id: "eval_ee_theory",
    title: "UEE001 Mid-Sem Viva Voce",
    courseId: "course_uee001",
    type: EvaluationType.MID_SEMESTER_VIVA,
    weightage: 15,
    status: "Completed",
    secureAssessmentEnabled: true,
    proctoringLevel: "Medium",
    createdAt: "2026-06-20T09:00:00Z"
  }
];

export const INITIAL_RUBRICS: Rubric[] = [
  {
    id: "rubric_ds_lab",
    evaluationId: "eval_ds_lab",
    criteria: [
      {
        id: "crit_logic",
        title: "Algorithm Logic & Correctness",
        maxMarks: 10,
        description: "Optimal logic flow, handling boundary scenarios and time complexity.",
        descriptors: {
          excellent: "Optimal O(N log N) logic, verified with 5+ test cases, zero memory leaks.",
          proficient: "Correct code, satisfies 4/5 cases, slight sub-optimal time/space complexity.",
          developing: "Correct logic in theory, compiles but fails on several boundary test cases.",
          novice: "Compilation errors, logic completely faulty or missing basic structures."
        }
      },
      {
        id: "crit_coding_style",
        title: "Coding Standards & Readability",
        maxMarks: 5,
        description: "Adherence to clean code principles, naming conventions, and inline comments.",
        descriptors: {
          excellent: "Proper naming, highly modular code, consistent indentation, well-commented.",
          proficient: "Readable code, slightly inconsistent spacing or missing comments in helper functions.",
          developing: "Hard-coded values, poorly named variables, sparse modularity but runs.",
          novice: "Completely obfuscated single-line loops, no readability, chaotic names."
        }
      },
      {
        id: "crit_viva",
        title: "Viva Defense & Conceptual Understanding",
        maxMarks: 5,
        description: "Oral explanation of the approach, custom data structures, and reasoning.",
        descriptors: {
          excellent: "Clear, confident answers, explains stack-heap layout, answers follow-up twists instantly.",
          proficient: "Knows the flow well, slightly stumbles when asked to trace pointers on whiteboard.",
          developing: "Hesitant explanation, only understands their own code, fails on basic conceptual theory.",
          novice: "Unable to explain how the logic works, suspects copy-pasting or memory aid usage."
        }
      }
    ],
    evidenceRules: [
      "Mandatory Thapar GitLab Repository link",
      "Live terminal screen recording snapshot",
      "Signed integrity declaration form"
    ]
  },
  {
    id: "rubric_db_project",
    evaluationId: "eval_db_project",
    criteria: [
      {
        id: "crit_db_schema",
        title: "Relational Schema & 3NF Design",
        maxMarks: 15,
        description: "Database normalization up to 3rd Normal Form, proper primary and foreign keys.",
        descriptors: {
          excellent: "Perfect ER diagram matching 3NF, consistent keys, indexes optimized.",
          proficient: "Normalized to 2NF, slight transitive dependencies unresolved, valid keys.",
          developing: "High redundancy, single-table flat design, partial dependencies persist.",
          novice: "No keys defined, severe schema flaws, database doesn't run."
        }
      },
      {
        id: "crit_queries",
        title: "Complex Joins & Query Performance",
        maxMarks: 10,
        description: "Correct SQL syntax for subqueries, joins, aggregations, and performance index mapping.",
        descriptors: {
          excellent: "Advanced nested queries with aggregates, perfect indexes, swift query execution.",
          proficient: "Standard JOINs work fine, sub-optimal execution on massive collections.",
          developing: "Syntax errors, Cartesian product triggers, unable to join simple entities.",
          novice: "Failed to write simple select statements, empty query logs."
        }
      },
      {
        id: "crit_ui_integration",
        title: "UI Connection & CRUD Operations",
        maxMarks: 5,
        description: "Completeness of CRUD routing and responsive frontend integration.",
        descriptors: {
          excellent: "Flawless end-to-end dashboard, secure connection strings, graceful errors.",
          proficient: "Fully functional, minor layout shifting, CRUD works but misses edge error checks.",
          developing: "Broken updates or deletes, only partial connection to backend database.",
          novice: "No UI integrated, console logs mock database arrays only."
        }
      }
    ],
    evidenceRules: [
      "Live cloud deployed system demo URL",
      "Database backup file (.sql schema export)",
      "Individual contribution log document"
    ]
  }
];

export const INITIAL_STUDENTS: Student[] = [
  // UCS301 DS Lab students
  {
    id: "102303001",
    name: "Arjun Sharma",
    email: "asharma_be23@thapar.edu",
    batch: "COE1",
    section: "COE1",
    courseId: "course_ucs301",
    markingStatus: "Marked",
    marking: {
      criteriaMarks: { crit_logic: 9, crit_coding_style: 5, crit_viva: 4 },
      remarks: "Excellent logical structure. Confident answer in viva on memory layout of AVL trees.",
      evidenceUrl: "https://gitlab.thapar.edu/asharma/ucs301-lab-avl",
      markedAt: "2026-07-02T11:00:00Z",
      markedBy: "eval_rajiv",
      moderated: false
    },
    integrityReport: {
      riskScore: 12,
      focusLostCount: 2,
      copyPasteAttempts: 0,
      detectedDevicesCount: 0,
      proctoringLogs: [
        { timestamp: "10:05", event: "Exam started normally", status: "info" },
        { timestamp: "10:22", event: "Tab focus changed briefly (2s)", status: "warning" },
        { timestamp: "10:45", event: "Exam submitted successfully", status: "info" }
      ]
    }
  },
  {
    id: "102303002",
    name: "Gurpreet Singh",
    email: "gsingh_be23@thapar.edu",
    batch: "COE1",
    section: "COE1",
    courseId: "course_ucs301",
    markingStatus: "Marked",
    marking: {
      criteriaMarks: { crit_logic: 10, crit_coding_style: 5, crit_viva: 5 },
      remarks: "Exceptional submission. Fully automated test suite written by himself.",
      evidenceUrl: "https://gitlab.thapar.edu/gsingh/ucs301-redblack",
      markedAt: "2026-07-02T11:20:00Z",
      markedBy: "eval_rajiv",
      moderated: false
    },
    integrityReport: {
      riskScore: 5,
      focusLostCount: 0,
      copyPasteAttempts: 0,
      detectedDevicesCount: 0,
      proctoringLogs: [
        { timestamp: "10:02", event: "Exam started", status: "info" },
        { timestamp: "10:40", event: "Submissions saved", status: "info" }
      ]
    }
  },
  {
    id: "102303003",
    name: "Rohan Verma",
    email: "rverma_be23@thapar.edu",
    batch: "COE2",
    section: "COE2",
    courseId: "course_ucs301",
    markingStatus: "Marked",
    marking: {
      criteriaMarks: { crit_logic: 4, crit_coding_style: 2, crit_viva: 3 },
      remarks: "Struggled with the tree insertion logic. Viva defense was weak on pointer rotations.",
      evidenceUrl: "https://gitlab.thapar.edu/rverma/ucs301-lab-avl-broken",
      markedAt: "2026-07-02T14:15:00Z",
      markedBy: "eval_rahul",
      moderated: false
    },
    integrityReport: {
      riskScore: 28,
      focusLostCount: 6,
      copyPasteAttempts: 1,
      detectedDevicesCount: 0,
      proctoringLogs: [
        { timestamp: "14:02", event: "Exam initialized", status: "info" },
        { timestamp: "14:10", event: "Attempted copy-paste action in terminal editor", status: "warning" },
        { timestamp: "14:25", event: "Alt-Tab window switch detected", status: "warning" }
      ]
    }
  },
  {
    id: "102303004",
    name: "Ananya Iyer",
    email: "aiyer_be23@thapar.edu",
    batch: "COE2",
    section: "COE2",
    courseId: "course_ucs301",
    markingStatus: "Marked",
    marking: {
      criteriaMarks: { crit_logic: 10, crit_coding_style: 5, crit_viva: 5 },
      remarks: "Perfect score. Answered advanced questions on heap allocation.",
      evidenceUrl: "https://gitlab.thapar.edu/aiyer/ucs301-heap-sort",
      markedAt: "2026-07-02T14:40:00Z",
      markedBy: "eval_rahul",
      moderated: false
    },
    integrityReport: {
      riskScore: 8,
      focusLostCount: 1,
      copyPasteAttempts: 0,
      detectedDevicesCount: 0,
      proctoringLogs: [
        { timestamp: "14:01", event: "Exam started", status: "info" }
      ]
    }
  },
  {
    id: "102303005",
    name: "Priya Sharma",
    email: "psharma_be23@thapar.edu",
    batch: "COE3",
    section: "COE3",
    courseId: "course_ucs301",
    markingStatus: "Marked",
    marking: {
      criteriaMarks: { crit_logic: 3, crit_coding_style: 3, crit_viva: 2 },
      remarks: "Codes did not compile. High similarity flag checked, suspicious syntax alignment.",
      evidenceUrl: "https://gitlab.thapar.edu/psharma/ucs301-bst-copy",
      markedAt: "2026-07-03T10:30:00Z",
      markedBy: "eval_seema",
      moderated: true,
      moderationAdjustment: -2,
      moderationNotes: "Severe similarity with internet templates. Viva confirms poor understanding. Reduced by 2 marks.",
      moderatorId: "eval_meenakshi"
    },
    integrityReport: {
      riskScore: 88,
      focusLostCount: 18,
      copyPasteAttempts: 12,
      detectedDevicesCount: 1,
      proctoringLogs: [
        { timestamp: "10:02", event: "Exam started", status: "info" },
        { timestamp: "10:11", event: "Multiple copy-pasted blocks detected from external buffers", status: "critical" },
        { timestamp: "10:15", event: "Secondary face/device detected in viewport", status: "critical" },
        { timestamp: "10:25", event: "Frequent browser window blur event (>15 times)", status: "critical" }
      ]
    }
  },
  {
    id: "102303006",
    name: "Divyansh Gupta",
    email: "dgupta_be23@thapar.edu",
    batch: "COE3",
    section: "COE3",
    courseId: "course_ucs301",
    markingStatus: "Pending",
    integrityReport: {
      riskScore: 15,
      focusLostCount: 3,
      copyPasteAttempts: 0,
      detectedDevicesCount: 0,
      proctoringLogs: [
        { timestamp: "10:00", event: "Exam started", status: "info" }
      ]
    }
  },
  {
    id: "102303007",
    name: "Mehar Preet Kaur",
    email: "mpreet_be23@thapar.edu",
    batch: "CSBS",
    section: "CSBS",
    courseId: "course_ucs301",
    markingStatus: "Pending",
    integrityReport: {
      riskScore: 92,
      focusLostCount: 22,
      copyPasteAttempts: 15,
      detectedDevicesCount: 2,
      proctoringLogs: [
        { timestamp: "10:01", event: "Exam started", status: "info" },
        { timestamp: "10:10", event: "Copy-paste block detected (1200 characters)", status: "critical" },
        { timestamp: "10:18", event: "Second person detected in camera view", status: "critical" },
        { timestamp: "10:24", event: "Switching keyboard layouts and focus lost", status: "warning" }
      ]
    }
  },

  // UCS401 Database Students
  {
    id: "102203051",
    name: "Kabir Malhotra",
    email: "kmalhotra_be22@thapar.edu",
    batch: "CSBS",
    section: "CSBS",
    courseId: "course_ucs401",
    markingStatus: "Marked",
    marking: {
      criteriaMarks: { crit_db_schema: 14, crit_queries: 9, crit_ui_integration: 4 },
      remarks: "Highly detailed schema diagrams and ER models. UI integrations with Express are secure.",
      evidenceUrl: "https://github.com/kabir-m/tiet-library-db",
      markedAt: "2026-07-03T15:00:00Z",
      markedBy: "eval_meenakshi",
      moderated: false
    }
  },
  {
    id: "102203052",
    name: "Ishita Garg",
    email: "igarg_be22@thapar.edu",
    batch: "COE2",
    section: "COE2",
    courseId: "course_ucs401",
    markingStatus: "Marked",
    marking: {
      criteriaMarks: { crit_db_schema: 15, crit_queries: 10, crit_ui_integration: 5 },
      remarks: "Exceptional schema design and flawless indexing. Database behaves smoothly under 10k rows load test.",
      evidenceUrl: "https://github.com/ishita-garg/tiet-attendance-tracker",
      markedAt: "2026-07-03T15:45:00Z",
      markedBy: "eval_meenakshi",
      moderated: true,
      moderationAdjustment: 0,
      moderationNotes: "Verified by Lead Coordinator. Score calibration checked, perfect marking consistency.",
      moderatorId: "eval_rajiv"
    }
  },
  {
    id: "102203053",
    name: "Siddharth Jain",
    email: "sjain_be22@thapar.edu",
    batch: "COE2",
    section: "COE2",
    courseId: "course_ucs401",
    markingStatus: "Under Review",
    marking: {
      criteriaMarks: { crit_db_schema: 11, crit_queries: 5, crit_ui_integration: 2 },
      remarks: "Fairly basic queries. Stumbled when explaining query plans and EXPLAIN ANALYZE blocks.",
      evidenceUrl: "https://github.com/sidjain/tiet-db-mess-portal",
      markedAt: "2026-07-04T10:12:00Z",
      markedBy: "eval_meenakshi",
      moderated: false
    }
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: "log_1",
    action: "System Setup",
    timestamp: "2026-07-01T09:00:00Z",
    user: "Dr. Maninder Singh",
    role: UserRole.UNIVERSITY_ADMIN,
    description: "Configured Thapar University primary departments: CSED, ECED, MED, BTD."
  },
  {
    id: "log_2",
    action: "Rubric Creation",
    timestamp: "2026-07-01T14:30:00Z",
    user: "Dr. Rajiv Kumar",
    role: UserRole.COURSE_COORDINATOR,
    description: "Published criteria and descriptors for 'UCS301 End Semester Lab Evaluation'."
  },
  {
    id: "log_3",
    action: "Evaluator Assignment",
    timestamp: "2026-07-02T08:15:00Z",
    user: "Dr. Rajiv Kumar",
    role: UserRole.COURSE_COORDINATOR,
    description: "Assigned Dr. Rahul Dev to sections COE2, COE3 and Prof. Seema Bawa to section COE3 for UCS301."
  },
  {
    id: "log_4",
    action: "Proctoring Enabled",
    timestamp: "2026-07-02T09:45:00Z",
    user: "Dr. Rajiv Kumar",
    role: UserRole.COURSE_COORDINATOR,
    description: "Activated Secure Assessment Monitoring for UCS301. Anti-copy-paste rules locked."
  },
  {
    id: "log_5",
    action: "Marking Submission",
    timestamp: "2026-07-02T11:22:00Z",
    user: "Dr. Rajiv Kumar",
    role: UserRole.EVALUATOR_FACULTY,
    description: "Evaluated Arjun Sharma (Roll: 102303001) for UCS301 with marks 18/20."
  },
  {
    id: "log_6",
    action: "Moderation Override",
    timestamp: "2026-07-03T11:40:00Z",
    user: "Prof. Meenakshi",
    role: UserRole.MODERATOR,
    description: "Reduced marks of Priya Sharma (Roll: 102303005) by 2.0 due to verified plagiarized evidence."
  }
];

export const INITIAL_EVALUATOR_ASSIGNMENTS: EvaluatorAssignment[] = [
  { id: "map_1", evaluatorId: "eval_rajiv", courseId: "course_ucs301", batch: "COE1" },
  { id: "map_2", evaluatorId: "eval_rajiv", courseId: "course_ucs301", batch: "COE2" },
  { id: "map_3", evaluatorId: "eval_rahul", courseId: "course_ucs301", batch: "COE3" },
  { id: "map_4", evaluatorId: "eval_seema", courseId: "course_ucs301", batch: "CSBS" },
  { id: "map_5", evaluatorId: "eval_meenakshi", courseId: "course_ucs401", batch: "COE1" },
  { id: "map_6", evaluatorId: "eval_meenakshi", courseId: "course_ucs401", batch: "COE2" }
];

export const INITIAL_ROLE_PERMISSIONS: RolePermission[] = [
  {
    role: UserRole.UNIVERSITY_ADMIN,
    manageSetup: true,
    configureRubrics: true,
    markStudents: true,
    moderateMarks: true,
    viewCalibration: true,
    viewLogs: true,
    bypassProctoring: true
  },
  {
    role: UserRole.DEPARTMENT_ADMIN,
    manageSetup: true,
    configureRubrics: true,
    markStudents: true,
    moderateMarks: true,
    viewCalibration: true,
    viewLogs: true,
    bypassProctoring: false
  },
  {
    role: UserRole.COURSE_COORDINATOR,
    manageSetup: false,
    configureRubrics: true,
    markStudents: true,
    moderateMarks: true,
    viewCalibration: true,
    viewLogs: true,
    bypassProctoring: false
  },
  {
    role: UserRole.EVALUATOR_FACULTY,
    manageSetup: false,
    configureRubrics: false,
    markStudents: true,
    moderateMarks: false,
    viewCalibration: false,
    viewLogs: false,
    bypassProctoring: false
  },
  {
    role: UserRole.MODERATOR,
    manageSetup: false,
    configureRubrics: false,
    markStudents: false,
    moderateMarks: true,
    viewCalibration: true,
    viewLogs: true,
    bypassProctoring: true
  },
  {
    role: UserRole.STUDENT,
    manageSetup: false,
    configureRubrics: false,
    markStudents: false,
    moderateMarks: false,
    viewCalibration: false,
    viewLogs: false,
    bypassProctoring: false
  },
  {
    role: UserRole.PLATFORM_ADMIN,
    manageSetup: true,
    configureRubrics: true,
    markStudents: true,
    moderateMarks: true,
    viewCalibration: true,
    viewLogs: true,
    bypassProctoring: true
  }
];
