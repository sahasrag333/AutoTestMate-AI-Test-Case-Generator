from __future__ import annotations

import json
import re


TEST_CASE_SPLIT_PATTERN = re.compile(r"\*\*Test Case\s+\d+\s*:\s*", re.IGNORECASE)
OBJECTIVE_PATTERN = re.compile(r"\*\*Objective:\*\*(.*?)(?=\n\s*\*\*[^*]+:\*\*|$)", re.IGNORECASE | re.DOTALL)
PRECONDITION_PATTERN = re.compile(r"\*\*Preconditions?:\*\*(.*?)(?=\n\s*\*\*[^*]+:\*\*|$)", re.IGNORECASE | re.DOTALL)
TEST_STEPS_PATTERN = re.compile(r"\*\*Test Steps:\*\*(.*)$", re.IGNORECASE | re.DOTALL)
STEP_PATTERN = re.compile(
    r"(\d+)\.\s*\*\*Action:\*\*(.*?)\*\*Expected Result:\*\*(.*?)(?=\d+\.\s*\*\*Action:\*\*|\*\*Test Coverage Summary\*\*|$)",
    re.DOTALL,
)
JSON_BLOCK_PATTERN = re.compile(r"```json\s*(.*?)```", re.IGNORECASE | re.DOTALL)


def _fallback_parsing_error() -> list[dict]:
    return [
        {
            "name": "Parsing Error",
            "description": "Unable to parse AI response into structured test cases.",
            "precondition": "Review the raw AI response manually.",
            "steps": ["1 | Check raw response | Extract test cases manually"],
        }
    ]


def _default_step_for_name(test_case_name: str) -> str:
    normalized_name = (test_case_name or "Test Case").strip()
    return f"1 | Execute scenario for {normalized_name} | Verify the expected functional outcome"


def _extract_json_test_cases(markdown_text: str) -> list[dict] | None:
    for match in JSON_BLOCK_PATTERN.finditer(markdown_text or ""):
        block = match.group(1).strip()
        if not block:
            continue
        try:
            data = json.loads(block)
        except json.JSONDecodeError:
            continue

        if isinstance(data, list):
            normalized_cases = []
            for idx, item in enumerate(data, start=1):
                if not isinstance(item, dict):
                    continue
                name = str(item.get("name") or f"Test Case {idx}").strip()
                description = str(item.get("description") or item.get("objective") or "").strip()
                precondition = str(item.get("precondition") or item.get("preconditions") or "").strip()
                raw_steps = item.get("steps")

                steps: list[str] = []
                if isinstance(raw_steps, list):
                    for step_idx, step in enumerate(raw_steps, start=1):
                        if isinstance(step, str) and step.strip():
                            steps.append(step.strip())
                        elif isinstance(step, dict):
                            step_num = str(step.get("stepNum") or step_idx).strip()
                            step_desc = str(step.get("stepDesc") or step.get("action") or "").strip()
                            expected_result = str(step.get("expectedResult") or "").strip()
                            steps.append(f"{step_num} | {step_desc} | {expected_result}")
                if not steps:
                    steps = [_default_step_for_name(name)]

                normalized_cases.append(
                    {
                        "name": name,
                        "description": description,
                        "precondition": precondition,
                        "steps": steps,
                    }
                )

            if normalized_cases:
                return normalized_cases

    return None


def parse_markdown_to_test_cases(markdown_text: str) -> list[dict]:
    try:
        if not markdown_text or not markdown_text.strip():
            return _fallback_parsing_error()

        json_cases = _extract_json_test_cases(markdown_text)
        if json_cases is not None:
            return json_cases

        sections = TEST_CASE_SPLIT_PATTERN.split(markdown_text)
        if len(sections) <= 1:
            return _fallback_parsing_error()

        parsed_cases = []
        for idx, section in enumerate(sections[1:], start=1):
            section = section.strip()
            if not section:
                continue

            name_match = re.match(r"(.*?)(?=\*\*|$)", section, re.DOTALL)
            name = name_match.group(1).strip(" \n:-") if name_match else ""
            name = name or f"Test Case {idx}"

            objective_match = OBJECTIVE_PATTERN.search(section)
            description = objective_match.group(1).strip() if objective_match else "Functional validation scenario"

            precondition_match = PRECONDITION_PATTERN.search(section)
            precondition = precondition_match.group(1).strip() if precondition_match else "Required setup and data are available"

            steps: list[str] = []
            steps_block_match = TEST_STEPS_PATTERN.search(section)
            if steps_block_match:
                steps_block = steps_block_match.group(1)
                for step_match in STEP_PATTERN.finditer(steps_block):
                    step_num = step_match.group(1).strip()
                    step_desc = step_match.group(2).strip()
                    expected_result = step_match.group(3).strip()
                    steps.append(f"{step_num} | {step_desc} | {expected_result}")

            if not steps:
                steps = [_default_step_for_name(name)]

            parsed_cases.append(
                {
                    "name": name,
                    "description": description,
                    "precondition": precondition,
                    "steps": steps,
                }
            )

        return parsed_cases if parsed_cases else _fallback_parsing_error()
    except Exception:
        return _fallback_parsing_error()
