import copy
import json
import random
import threading
import time
from pathlib import Path
from typing import Any


DEFAULT_TENANT_ID = "default-tenant"
BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
SEED_FILE = DATA_DIR / f"{DEFAULT_TENANT_ID}.seed.json"
DATA_FILE = DATA_DIR / f"{DEFAULT_TENANT_ID}.json"


def build_id(prefix: str) -> str:
    return f"{prefix}_{int(time.time() * 1000)}_{random.randrange(36**6):06x}"


class JsonStore:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._snapshot: dict[str, Any] = {}
        self.init()

    def init(self) -> None:
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        if not DATA_FILE.exists():
            seed = json.loads(SEED_FILE.read_text(encoding="utf-8"))
            DATA_FILE.write_text(json.dumps(seed, indent=2), encoding="utf-8")
        self._snapshot = json.loads(DATA_FILE.read_text(encoding="utf-8"))

    def get_snapshot(self) -> dict[str, Any]:
        with self._lock:
            return copy.deepcopy(self._snapshot)

    def reset(self) -> dict[str, Any]:
        with self._lock:
            self._snapshot = json.loads(SEED_FILE.read_text(encoding="utf-8"))
            self._persist()
            return copy.deepcopy(self._snapshot)

    def update(self, mutator) -> dict[str, Any]:
        with self._lock:
            draft = copy.deepcopy(self._snapshot)
            mutator(draft)
            self._snapshot = draft
            self._persist()
            return copy.deepcopy(self._snapshot)

    def _persist(self) -> None:
        DATA_FILE.write_text(json.dumps(self._snapshot, indent=2), encoding="utf-8")


store = JsonStore()


def append_audit_log(snapshot: dict[str, Any], actor: dict[str, str], action: str, description: str) -> dict[str, Any]:
    entry = {
        "id": build_id("log"),
        "action": action,
        "description": description,
        "timestamp": _now(),
        "user": actor["user"],
        "role": actor["role"],
    }
    snapshot["auditLogs"] = [entry, *snapshot["auditLogs"]]
    return entry


def append_version(
    snapshot: dict[str, Any],
    actor: dict[str, str],
    entity_type: str,
    entity_id: str,
    action: str,
    summary: str,
) -> dict[str, Any]:
    entry = {
        "id": build_id("ver"),
        "entityType": entity_type,
        "entityId": entity_id,
        "action": action,
        "timestamp": _now(),
        "user": actor["user"],
        "role": actor["role"],
        "summary": summary,
    }
    snapshot["versionHistory"] = [entry, *snapshot.get("versionHistory", [])]
    return entry


def replace_role_permissions(snapshot: dict[str, Any], permissions: list[dict[str, Any]]) -> None:
    snapshot["rolePermissions"] = [dict(item) for item in permissions]


def compute_course_analytics(snapshot: dict[str, Any]) -> list[dict[str, Any]]:
    result = []
    for course in snapshot["courses"]:
        marked_students = [
            student for student in snapshot["students"] if student["courseId"] == course["id"] and student.get("marking")
        ]
        max_score = _get_course_max_score(snapshot, course["id"])
        evaluated_count = len(marked_students)
        total_score = sum(_compute_total(student.get("marking")) for student in marked_students)
        average_score = round(total_score / evaluated_count, 1) if evaluated_count else 0
        pass_count = 0
        if max_score:
            pass_count = sum(1 for student in marked_students if _compute_total(student.get("marking")) >= max_score / 2)

        result.append(
            {
                "courseId": course["id"],
                "courseCode": course["code"],
                "averageScore": average_score,
                "passRate": round((pass_count / evaluated_count) * 100) if evaluated_count else 0,
                "evaluatedCount": evaluated_count,
                "maxScore": max_score,
            }
        )
    return result


def compute_calibration_flags(snapshot: dict[str, Any]) -> list[dict[str, Any]]:
    flags: list[dict[str, Any]] = []
    evaluators_by_id = {item["id"]: item for item in snapshot["evaluators"]}

    for evaluation in snapshot["evaluations"]:
        course_students = [
            student
            for student in snapshot["students"]
            if student["courseId"] == evaluation["courseId"] and student.get("marking", {}).get("markedBy")
        ]
        if not course_students:
            continue

        target_mean = _compute_evaluation_target(snapshot, evaluation)
        students_by_evaluator: dict[str, list[dict[str, Any]]] = {}
        for student in course_students:
            evaluator_id = student["marking"]["markedBy"]
            students_by_evaluator.setdefault(evaluator_id, []).append(student)

        for evaluator_id, marked_students in students_by_evaluator.items():
            total_score = sum(_compute_total(student.get("marking")) for student in marked_students)
            mean_score = round(total_score / len(marked_students), 1)
            deviation = round(mean_score - target_mean, 1)
            status = "warning" if abs(deviation) >= 1.5 else "ok"

            flags.append(
                {
                    "evaluatorId": evaluator_id,
                    "evaluatorName": evaluators_by_id.get(evaluator_id, {}).get("name", evaluator_id),
                    "courseId": evaluation["courseId"],
                    "meanScore": mean_score,
                    "targetMean": target_mean,
                    "deviation": deviation,
                    "markedCount": len(marked_students),
                    "status": status,
                    "reason": (
                        f"Deviation {'+' if deviation >= 0 else ''}{deviation} from target mean {target_mean}"
                        if status == "warning"
                        else "Within calibration tolerance"
                    ),
                }
            )

    flags.sort(key=lambda item: abs(item["deviation"]), reverse=True)
    return flags


def _compute_total(marking: dict[str, Any] | None) -> float:
    if not marking:
        return 0
    criteria_total = sum(marking.get("criteriaMarks", {}).values())
    return criteria_total + (marking.get("moderationAdjustment") or 0)


def _get_course_max_score(snapshot: dict[str, Any], course_id: str) -> int:
    evaluation = next((item for item in snapshot["evaluations"] if item["courseId"] == course_id), None)
    if not evaluation:
        return 0
    rubric = next((item for item in snapshot["rubrics"] if item["evaluationId"] == evaluation["id"]), None)
    if not rubric:
        return 0
    return sum(item["maxMarks"] for item in rubric["criteria"])


def _compute_evaluation_target(snapshot: dict[str, Any], evaluation: dict[str, Any]) -> float:
    marked_students = [
        student for student in snapshot["students"] if student["courseId"] == evaluation["courseId"] and student.get("marking")
    ]
    if not marked_students:
        return 0
    total_score = sum(_compute_total(student.get("marking")) for student in marked_students)
    return round(total_score / len(marked_students), 1)


def _now() -> str:
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
