import re


COUNT_PATTERN = re.compile(r"(\d+)\s*(test\s*cases?|tests?)", re.IGNORECASE)
MAX_TEST_CASES = 25


def _detect_count_from_text(raw_prompt: str) -> int | None:
    match = COUNT_PATTERN.search(raw_prompt or "")
    if not match:
        return None
    return int(match.group(1))


def build_structured_prompt(raw_prompt: str, test_case_count: int | None = None) -> str:
    detected_count = _detect_count_from_text(raw_prompt)

    final_count: int | None = test_case_count if test_case_count is not None else detected_count
    if final_count is not None:
        final_count = min(final_count, MAX_TEST_CASES)
        count_instruction = (
            f"Generate **exactly {final_count}** functional test cases: "
            f"numbered 1 through {final_count}, no more, no fewer."
        )
    else:
        count_instruction = "Generate **3–7** comprehensive functional test cases (positive and negative flows)."

    return f"""You are **AutoTestMate**, a world-class QA Engineer and Prompt Architect. Your task is to create an **exhaustive suite of functional test cases** based on the user's requirement. Do **not** include performance, security, or non-functional tests unless the user specifically requests them.

Original requirement:
---
"{raw_prompt}"
---

INSTRUCTIONS:
1. {count_instruction}
2. Begin with a **Requirement Overview**: restate the requirement in clear, detailed QA language.
3. Then provide a structured **Test Case Plan** section:
   - Cover positive flows and negative error-handling scenarios.
   - Exclude performance, security, and other non-functional tests unless explicitly mentioned.
4. Use this exact Markdown format:

## Requirement Overview
Provide 2–3 sentences summarizing the functionality to be tested, listing any assumptions.

## Test Case Plan
Test cases must follow this template:

**Test Case 1: [Name]**
**Objective:** Short description of the functionality being verified
**Preconditions:** Setup, configuration, or data prerequisites
**Test Steps:**
1. **Action:** Step description
   **Expected Result:** Precise expected outcome
2. **Action:** …
   **Expected Result:** …

**Test Case 2: [Name]**
… repeat for each test

5. Label each test case sequentially (1, 2, 3…).
6. Make steps extremely detailed—no placeholders.
7. Ensure every functional requirement from the original prompt is tested.

Start output with "## Requirement Overview" and end with a "**Test Coverage Summary**" listing all covered functional areas."""
