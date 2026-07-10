from time import gmtime, strftime
from typing import Any

from fastapi import FastAPI, Header, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from .store import (
    append_audit_log,
    append_version,
    build_id,
    compute_calibration_flags,
    compute_course_analytics,
    replace_role_permissions,
    store,
)


app = FastAPI(title="EvalTrust API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SETUP_ROLES = {"University Admin", "Department Admin", "Platform Admin"}
EVALUATION_ROLES = SETUP_ROLES | {"Course Coordinator"}
MARKING_ROLES = EVALUATION_ROLES | {"Evaluator/Faculty"}
MODERATION_ROLES = {"University Admin", "Department Admin", "Course Coordinator", "Moderator"}
ALL_ROLES = {
    "University Admin",
    "Department Admin",
    "Course Coordinator",
    "Evaluator/Faculty",
    "Moderator",
    "Student",
    "Platform Admin",
}


@app.exception_handler(HTTPException)
async def http_exception_handler(_request: Request, exc: HTTPException) -> JSONResponse:
    return JSONResponse(status_code=exc.status_code, content={"error": exc.detail})


@app.exception_handler(Exception)
async def generic_exception_handler(_request: Request, exc: Exception) -> JSONResponse:
    return JSONResponse(status_code=500, content={"error": str(exc) or "Unexpected server error."})


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_request: Request, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(status_code=422, content={"error": str(exc)})


class DepartmentCreate(BaseModel):
    name: str
    code: str
    head: str


class CourseCreate(BaseModel):
    code: str
    name: str
    deptId: str
    coordinator: str
    semester: str


class EvaluationCreate(BaseModel):
    title: str
    courseId: str
    type: str
    weightage: int | float
    status: str
    secureAssessmentEnabled: bool
    proctoringLevel: str


class StatusUpdate(BaseModel):
    status: str


class ProctoringUpdate(BaseModel):
    enabled: bool
    proctoringLevel: str


class RubricPayload(BaseModel):
    id: str
    evaluationId: str
    criteria: list[dict[str, Any]]
    evidenceRules: list[str]


class EvaluatorCreate(BaseModel):
    name: str
    email: str
    department: str


class AssignmentCreate(BaseModel):
    evaluatorId: str
    courseId: str
    batch: str


class PermissionsPayload(BaseModel):
    permissions: list[dict[str, Any]]


class StudentsImportPayload(BaseModel):
    students: list[dict[str, Any]]


class CourseAssignPayload(BaseModel):
    studentIds: list[str]
    courseId: str


class StudentMarkingPayload(BaseModel):
    criteriaMarks: dict[str, int | float]
    remarks: str
    evidenceUrl: str
    markedBy: str


class ReviewPayload(BaseModel):
    notes: str


class ModerationPayload(BaseModel):
    adjustment: int | float
    notes: str
    moderatorId: str


class AuditPayload(BaseModel):
    action: str
    description: str


def actor_context(x_tenant_id: str | None, x_user_name: str | None, x_user_role: str | None) -> dict[str, str]:
    role = x_user_role if x_user_role in ALL_ROLES else "University Admin"
    return {
        "tenantId": x_tenant_id or "default-tenant",
        "user": x_user_name or "EvalTrust Operator",
        "role": role,
    }


def require_role(actor: dict[str, str], allowed: set[str]) -> None:
    if actor["role"] not in allowed:
        raise HTTPException(status_code=403, detail=f"Role '{actor['role']}' cannot perform this action.")


def response_payload(snapshot: dict[str, Any]) -> dict[str, Any]:
    return {
        "data": snapshot,
        "analytics": {
            "courses": compute_course_analytics(snapshot),
            "calibration": compute_calibration_flags(snapshot),
        },
    }


def now_iso() -> str:
    return strftime("%Y-%m-%dT%H:%M:%SZ", gmtime())


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/bootstrap")
def bootstrap() -> dict[str, Any]:
    return response_payload(store.get_snapshot())


@app.get("/api/analytics")
def analytics() -> dict[str, Any]:
    snapshot = store.get_snapshot()
    return {
        "courses": compute_course_analytics(snapshot),
        "calibration": compute_calibration_flags(snapshot),
    }


@app.get("/api/assignments")
def assignments() -> dict[str, Any]:
    return {"data": store.get_snapshot()["evaluatorAssignments"]}


@app.get("/api/permissions")
def permissions() -> dict[str, Any]:
    return {"data": store.get_snapshot()["rolePermissions"]}


@app.post("/api/departments", status_code=201)
def create_department(
    payload: DepartmentCreate,
    x_tenant_id: str | None = Header(default=None),
    x_user_name: str | None = Header(default=None),
    x_user_role: str | None = Header(default=None),
) -> dict[str, Any]:
    actor = actor_context(x_tenant_id, x_user_name, x_user_role)
    require_role(actor, SETUP_ROLES)

    snapshot = store.update(
        lambda draft: _create_department(draft, actor, payload.model_dump())
    )
    return response_payload(snapshot)


def _create_department(draft: dict[str, Any], actor: dict[str, str], payload: dict[str, Any]) -> None:
    department = {"id": build_id("dept"), **payload}
    draft["departments"].append(department)
    append_audit_log(
        draft,
        actor,
        "Department Created",
        f"Created department '{payload['name']}' ({payload['code']}) led by {payload['head']}.",
    )
    append_version(draft, actor, "department", department["id"], "created", f"{payload['code']} created")


@app.post("/api/courses", status_code=201)
def create_course(
    payload: CourseCreate,
    x_tenant_id: str | None = Header(default=None),
    x_user_name: str | None = Header(default=None),
    x_user_role: str | None = Header(default=None),
) -> dict[str, Any]:
    actor = actor_context(x_tenant_id, x_user_name, x_user_role)
    require_role(actor, SETUP_ROLES)
    snapshot = store.update(lambda draft: _create_course(draft, actor, payload.model_dump()))
    return response_payload(snapshot)


def _create_course(draft: dict[str, Any], actor: dict[str, str], payload: dict[str, Any]) -> None:
    course = {"id": build_id("course"), **payload}
    draft["courses"].append(course)
    append_audit_log(
        draft,
        actor,
        "Course Configured",
        f"Added course '{payload['name']}' ({payload['code']}) co-ordinated by {payload['coordinator']}.",
    )
    append_version(draft, actor, "course", course["id"], "created", f"{payload['code']} created")


@app.post("/api/evaluations", status_code=201)
def create_evaluation(
    payload: EvaluationCreate,
    x_tenant_id: str | None = Header(default=None),
    x_user_name: str | None = Header(default=None),
    x_user_role: str | None = Header(default=None),
) -> dict[str, Any]:
    actor = actor_context(x_tenant_id, x_user_name, x_user_role)
    require_role(actor, EVALUATION_ROLES)
    snapshot = store.update(lambda draft: _create_evaluation(draft, actor, payload.model_dump()))
    return response_payload(snapshot)


def _create_evaluation(draft: dict[str, Any], actor: dict[str, str], payload: dict[str, Any]) -> None:
    evaluation = {"id": build_id("eval"), "createdAt": now_iso(), **payload}
    draft["evaluations"].append(evaluation)
    append_audit_log(
        draft,
        actor,
        "Evaluation Created",
        f"Initialized evaluation '{payload['title']}' with {payload['weightage']}% weightage.",
    )
    append_version(draft, actor, "evaluation", evaluation["id"], "created", f"{payload['title']} created")


@app.patch("/api/evaluations/{evaluation_id}/status")
def update_evaluation_status(
    evaluation_id: str,
    payload: StatusUpdate,
    x_tenant_id: str | None = Header(default=None),
    x_user_name: str | None = Header(default=None),
    x_user_role: str | None = Header(default=None),
) -> dict[str, Any]:
    actor = actor_context(x_tenant_id, x_user_name, x_user_role)
    require_role(actor, EVALUATION_ROLES)
    snapshot = store.update(lambda draft: _update_evaluation_status(draft, actor, evaluation_id, payload.status))
    return response_payload(snapshot)


def _update_evaluation_status(draft: dict[str, Any], actor: dict[str, str], evaluation_id: str, status: str) -> None:
    evaluation = next((item for item in draft["evaluations"] if item["id"] == evaluation_id), None)
    if not evaluation:
        raise HTTPException(status_code=404, detail="Evaluation not found.")
    evaluation["status"] = status
    append_audit_log(draft, actor, "Evaluation Status Updated", f"Status of '{evaluation['title']}' set to '{status}'.")
    append_version(draft, actor, "evaluation", evaluation_id, "status_updated", f"{evaluation['title']} -> {status}")


@app.patch("/api/evaluations/{evaluation_id}/proctoring")
def update_proctoring(
    evaluation_id: str,
    payload: ProctoringUpdate,
    x_tenant_id: str | None = Header(default=None),
    x_user_name: str | None = Header(default=None),
    x_user_role: str | None = Header(default=None),
) -> dict[str, Any]:
    actor = actor_context(x_tenant_id, x_user_name, x_user_role)
    require_role(actor, EVALUATION_ROLES)
    snapshot = store.update(lambda draft: _update_proctoring(draft, actor, evaluation_id, payload.model_dump()))
    return response_payload(snapshot)


def _update_proctoring(draft: dict[str, Any], actor: dict[str, str], evaluation_id: str, payload: dict[str, Any]) -> None:
    evaluation = next((item for item in draft["evaluations"] if item["id"] == evaluation_id), None)
    if not evaluation:
        raise HTTPException(status_code=404, detail="Evaluation not found.")
    evaluation["secureAssessmentEnabled"] = bool(payload["enabled"])
    evaluation["proctoringLevel"] = payload["proctoringLevel"] if payload["enabled"] else "None"
    append_audit_log(
        draft,
        actor,
        "Proctoring Configured",
        f"Secure assessment {'enabled' if evaluation['secureAssessmentEnabled'] else 'disabled'} for '{evaluation['title']}' ({evaluation['proctoringLevel']}).",
    )
    append_version(
        draft,
        actor,
        "evaluation",
        evaluation_id,
        "proctoring_updated",
        f"{evaluation['title']} -> {evaluation['proctoringLevel']}",
    )


@app.put("/api/rubrics/{evaluation_id}")
def save_rubric(
    evaluation_id: str,
    payload: RubricPayload,
    x_tenant_id: str | None = Header(default=None),
    x_user_name: str | None = Header(default=None),
    x_user_role: str | None = Header(default=None),
) -> dict[str, Any]:
    actor = actor_context(x_tenant_id, x_user_name, x_user_role)
    require_role(actor, EVALUATION_ROLES)
    snapshot = store.update(lambda draft: _save_rubric(draft, actor, evaluation_id, payload.model_dump()))
    return response_payload(snapshot)


def _save_rubric(draft: dict[str, Any], actor: dict[str, str], evaluation_id: str, payload: dict[str, Any]) -> None:
    index = next(
        (idx for idx, item in enumerate(draft["rubrics"]) if item["id"] == payload["id"] or item["evaluationId"] == evaluation_id),
        None,
    )
    if index is None:
        draft["rubrics"].append(payload)
    else:
        draft["rubrics"][index] = payload
    append_audit_log(draft, actor, "Rubric Configured", f"Saved rubric configuration for evaluation '{payload['evaluationId']}'.")
    append_version(draft, actor, "rubric", payload["id"], "saved", f"Rubric saved for {payload['evaluationId']}")


@app.post("/api/evaluators", status_code=201)
def create_evaluator(
    payload: EvaluatorCreate,
    x_tenant_id: str | None = Header(default=None),
    x_user_name: str | None = Header(default=None),
    x_user_role: str | None = Header(default=None),
) -> dict[str, Any]:
    actor = actor_context(x_tenant_id, x_user_name, x_user_role)
    require_role(actor, EVALUATION_ROLES)
    snapshot = store.update(lambda draft: _create_evaluator(draft, actor, payload.model_dump()))
    return response_payload(snapshot)


def _create_evaluator(draft: dict[str, Any], actor: dict[str, str], payload: dict[str, Any]) -> None:
    evaluator = {"id": build_id("evalr"), **payload}
    draft["evaluators"].append(evaluator)
    append_audit_log(draft, actor, "Evaluator Profile Created", f"Registered evaluator '{payload['name']}'.")
    append_version(draft, actor, "evaluator", evaluator["id"], "created", f"{payload['name']} created")


@app.post("/api/assignments", status_code=201)
def create_assignment(
    payload: AssignmentCreate,
    x_tenant_id: str | None = Header(default=None),
    x_user_name: str | None = Header(default=None),
    x_user_role: str | None = Header(default=None),
) -> dict[str, Any]:
    actor = actor_context(x_tenant_id, x_user_name, x_user_role)
    require_role(actor, EVALUATION_ROLES)
    snapshot = store.update(lambda draft: _create_assignment(draft, actor, payload.model_dump()))
    return response_payload(snapshot)


def _create_assignment(draft: dict[str, Any], actor: dict[str, str], payload: dict[str, Any]) -> None:
    exists = any(
        item["evaluatorId"] == payload["evaluatorId"] and item["courseId"] == payload["courseId"] and item["batch"] == payload["batch"]
        for item in draft["evaluatorAssignments"]
    )
    if exists:
        raise HTTPException(status_code=409, detail="Assignment already exists.")

    assignment = {"id": build_id("map"), **payload}
    draft["evaluatorAssignments"].append(assignment)
    evaluator = next((item for item in draft["evaluators"] if item["id"] == payload["evaluatorId"]), None)
    course = next((item for item in draft["courses"] if item["id"] == payload["courseId"]), None)
    append_audit_log(
        draft,
        actor,
        "Evaluator Assigned",
        f"Assigned {evaluator['name'] if evaluator else payload['evaluatorId']} to {course['code'] if course else payload['courseId']} batch {payload['batch']}.",
    )
    append_version(draft, actor, "assignment", assignment["id"], "created", f"{assignment['batch']} mapped")


@app.delete("/api/assignments/{assignment_id}")
def delete_assignment(
    assignment_id: str,
    x_tenant_id: str | None = Header(default=None),
    x_user_name: str | None = Header(default=None),
    x_user_role: str | None = Header(default=None),
) -> dict[str, Any]:
    actor = actor_context(x_tenant_id, x_user_name, x_user_role)
    require_role(actor, EVALUATION_ROLES)
    snapshot = store.update(lambda draft: _delete_assignment(draft, actor, assignment_id))
    return response_payload(snapshot)


def _delete_assignment(draft: dict[str, Any], actor: dict[str, str], assignment_id: str) -> None:
    assignment = next((item for item in draft["evaluatorAssignments"] if item["id"] == assignment_id), None)
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found.")
    draft["evaluatorAssignments"] = [item for item in draft["evaluatorAssignments"] if item["id"] != assignment_id]
    append_audit_log(draft, actor, "Evaluator De-allocated", f"Removed evaluator assignment for batch {assignment['batch']}.")
    append_version(draft, actor, "assignment", assignment_id, "deleted", f"{assignment['batch']} unmapped")


@app.put("/api/permissions")
def update_permissions(
    payload: PermissionsPayload,
    x_tenant_id: str | None = Header(default=None),
    x_user_name: str | None = Header(default=None),
    x_user_role: str | None = Header(default=None),
) -> dict[str, Any]:
    actor = actor_context(x_tenant_id, x_user_name, x_user_role)
    require_role(actor, SETUP_ROLES)
    snapshot = store.update(lambda draft: _update_permissions(draft, actor, payload.permissions))
    return response_payload(snapshot)


def _update_permissions(draft: dict[str, Any], actor: dict[str, str], permissions: list[dict[str, Any]]) -> None:
    replace_role_permissions(draft, permissions)
    append_audit_log(draft, actor, "Permission Policy Updated", "Updated role-based access policy matrix.")
    append_version(draft, actor, "permission", "role-matrix", "saved", "Role permission matrix saved")


@app.post("/api/students/import")
def import_students(
    payload: StudentsImportPayload,
    x_tenant_id: str | None = Header(default=None),
    x_user_name: str | None = Header(default=None),
    x_user_role: str | None = Header(default=None),
) -> dict[str, Any]:
    actor = actor_context(x_tenant_id, x_user_name, x_user_role)
    require_role(actor, EVALUATION_ROLES)
    snapshot = store.update(lambda draft: _import_students(draft, actor, payload.students))
    return response_payload(snapshot)


def _import_students(draft: dict[str, Any], actor: dict[str, str], students: list[dict[str, Any]]) -> None:
    existing_ids = {item["id"] for item in draft["students"]}
    incoming = [item for item in students if item["id"] not in existing_ids]
    draft["students"].extend(incoming)
    append_audit_log(draft, actor, "Bulk Student Onboarding", f"Imported {len(incoming)} student profiles.")
    append_version(draft, actor, "student", "bulk-import", "created", f"{len(incoming)} students imported")


@app.post("/api/students/assign-course")
def assign_students_to_course(
    payload: CourseAssignPayload,
    x_tenant_id: str | None = Header(default=None),
    x_user_name: str | None = Header(default=None),
    x_user_role: str | None = Header(default=None),
) -> dict[str, Any]:
    actor = actor_context(x_tenant_id, x_user_name, x_user_role)
    require_role(actor, EVALUATION_ROLES)
    snapshot = store.update(lambda draft: _assign_students_to_course(draft, actor, payload.model_dump()))
    return response_payload(snapshot)


def _assign_students_to_course(draft: dict[str, Any], actor: dict[str, str], payload: dict[str, Any]) -> None:
    student_ids = set(payload["studentIds"])
    for student in draft["students"]:
        if student["id"] in student_ids:
            student["courseId"] = payload["courseId"]
    course = next((item for item in draft["courses"] if item["id"] == payload["courseId"]), None)
    append_audit_log(
        draft,
        actor,
        "Students Enrolled",
        f"Assigned {len(student_ids)} students to {course['code'] if course else payload['courseId']}.",
    )
    append_version(draft, actor, "student", payload["courseId"], "course_assigned", f"{len(student_ids)} students assigned")


@app.post("/api/students/{student_id}/marking")
def save_student_marking(
    student_id: str,
    payload: StudentMarkingPayload,
    x_tenant_id: str | None = Header(default=None),
    x_user_name: str | None = Header(default=None),
    x_user_role: str | None = Header(default=None),
) -> dict[str, Any]:
    actor = actor_context(x_tenant_id, x_user_name, x_user_role)
    require_role(actor, MARKING_ROLES)
    snapshot = store.update(lambda draft: _save_student_marking(draft, actor, student_id, payload.model_dump()))
    return response_payload(snapshot)


def _save_student_marking(draft: dict[str, Any], actor: dict[str, str], student_id: str, payload: dict[str, Any]) -> None:
    student = next((item for item in draft["students"] if item["id"] == student_id), None)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found.")
    student["markingStatus"] = "Marked"
    student["marking"] = {
        "criteriaMarks": payload["criteriaMarks"],
        "remarks": payload["remarks"],
        "evidenceUrl": payload["evidenceUrl"],
        "markedAt": now_iso(),
        "markedBy": payload["markedBy"],
        "moderated": False,
    }
    append_audit_log(draft, actor, "Marks Recorded", f"Recorded marks for {student['name']} ({student['id']}).")
    append_version(draft, actor, "marking", student_id, "saved", f"Marks saved for {student_id}")


@app.post("/api/students/{student_id}/review")
def flag_student_for_review(
    student_id: str,
    payload: ReviewPayload,
    x_tenant_id: str | None = Header(default=None),
    x_user_name: str | None = Header(default=None),
    x_user_role: str | None = Header(default=None),
) -> dict[str, Any]:
    actor = actor_context(x_tenant_id, x_user_name, x_user_role)
    require_role(actor, MODERATION_ROLES)
    snapshot = store.update(lambda draft: _flag_student_for_review(draft, actor, student_id, payload.notes))
    return response_payload(snapshot)


def _flag_student_for_review(draft: dict[str, Any], actor: dict[str, str], student_id: str, notes: str) -> None:
    student = next((item for item in draft["students"] if item["id"] == student_id), None)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found.")
    student["markingStatus"] = "Under Review"
    if student.get("marking"):
        student["marking"]["moderationNotes"] = notes
    append_audit_log(draft, actor, "Flagged for Review", f"Flagged {student['name']} ({student['id']}) for moderation review.")
    append_version(draft, actor, "moderation", student_id, "flagged", f"Review flagged for {student_id}")


@app.post("/api/students/{student_id}/moderation")
def apply_moderation(
    student_id: str,
    payload: ModerationPayload,
    x_tenant_id: str | None = Header(default=None),
    x_user_name: str | None = Header(default=None),
    x_user_role: str | None = Header(default=None),
) -> dict[str, Any]:
    actor = actor_context(x_tenant_id, x_user_name, x_user_role)
    require_role(actor, MODERATION_ROLES)
    snapshot = store.update(lambda draft: _apply_moderation(draft, actor, student_id, payload.model_dump()))
    return response_payload(snapshot)


def _apply_moderation(draft: dict[str, Any], actor: dict[str, str], student_id: str, payload: dict[str, Any]) -> None:
    student = next((item for item in draft["students"] if item["id"] == student_id), None)
    if not student or not student.get("marking"):
        raise HTTPException(status_code=404, detail="Student marking not found.")
    student["markingStatus"] = "Finalized"
    student["marking"] = {
        **student["marking"],
        "moderated": True,
        "moderationAdjustment": payload["adjustment"],
        "moderationNotes": payload["notes"],
        "moderatorId": payload["moderatorId"],
    }
    adjustment = payload["adjustment"]
    append_audit_log(
        draft,
        actor,
        "Moderation Executed",
        f"Moderated {student['name']} ({student['id']}) by {'+' if adjustment >= 0 else ''}{adjustment} marks.",
    )
    append_version(draft, actor, "moderation", student_id, "published", f"Finalized {student_id}")


@app.post("/api/audit")
def create_audit_event(
    payload: AuditPayload,
    x_tenant_id: str | None = Header(default=None),
    x_user_name: str | None = Header(default=None),
    x_user_role: str | None = Header(default=None),
) -> dict[str, Any]:
    actor = actor_context(x_tenant_id, x_user_name, x_user_role)
    require_role(actor, ALL_ROLES)
    snapshot = store.update(lambda draft: _create_audit_event(draft, actor, payload.model_dump()))
    return response_payload(snapshot)


def _create_audit_event(draft: dict[str, Any], actor: dict[str, str], payload: dict[str, Any]) -> None:
    append_audit_log(draft, actor, payload["action"], payload["description"])
    append_version(draft, actor, "audit", build_id("audit"), "logged", payload["action"])


@app.post("/api/reset")
def reset_data(
    x_tenant_id: str | None = Header(default=None),
    x_user_name: str | None = Header(default=None),
    x_user_role: str | None = Header(default=None),
) -> dict[str, Any]:
    actor = actor_context(x_tenant_id, x_user_name, x_user_role)
    require_role(actor, SETUP_ROLES)
    return response_payload(store.reset())
