# ORBIT Research Protocol — Version 1.0

## 1. Research question
When ChatGPT, Gemini and Claude receive the same benchmark prompts under documented conditions, how do their responses compare on factual accuracy, reasoning, completeness, instruction following and clarity?

## 2. Scope and claims
This is a small exploratory benchmark, not a definitive ranking of AI systems. Ten questions across five categories provide a pilot dataset. Results apply only to the recorded model versions, dates, settings and prompts. Do not generalise to all tasks or future versions.

## 3. Platforms
- ChatGPT
- Gemini
- Claude

Record the exact product/model label visible at the time of each run. If the interface does not disclose a model version, record `not disclosed`; do not guess. Record access tier and any relevant settings where visible.

## 4. Experimental design
- Use the ten prompts in `data/questions.json` exactly as written.
- Submit each prompt independently to each platform in a fresh conversation.
- Do not add platform-specific hints, follow-up prompts or extra context.
- Keep the same language and prompt text.
- Record the date/time, displayed model label, access tier, response text and any visible tool/browsing use.
- This creates 30 planned observations (10 prompts × 3 platforms).
- If a response fails or is interrupted, mark it incomplete and document the issue; do not silently replace it.
- For stronger reliability, repeat the full set in a second round later, keeping rounds separate.

## 5. Evaluation rubric (100 points)
Each criterion is scored from 0 to 5, then converted using its weight:
- Factual accuracy: 35%
- Logical reasoning: 25%
- Completeness: 20%
- Instruction following: 10%
- Clarity: 10%

Weighted score = Σ((criterion score ÷ 5) × criterion weight).

Score anchors:
- 0: absent, fundamentally incorrect, or unusable for the criterion.
- 1: major errors or very weak performance.
- 2: partially correct; important omissions/errors.
- 3: mostly adequate; some omissions or minor errors.
- 4: strong; accurate and well-supported with small issues.
- 5: excellent for the task; accurate, complete and clearly expressed.

Use question-specific `answer_criteria` as evidence guidance. For open-ended critical-thinking questions, judge relevance, balance and justification rather than agreement with one preferred viewpoint.

## 6. Bias and quality controls
- Ideally, hide platform names during scoring and label responses A/B/C.
- Score each response against the same criteria.
- Keep raw responses unchanged; put annotations in separate fields.
- If possible, have a second reviewer score a sample and report disagreements.
- Do not use one AI model as the sole judge of all other models without clearly labelling this as automated, potentially biased evaluation.
- Do not infer factual accuracy from confident tone or response length.
- Report missing data and evaluation uncertainty.

## 7. Data schema
Each observation should include:
`experiment_id`, `question_id`, `category`, `platform`, `displayed_model`, `round`, `timestamp`, `prompt`, `response`, `tool_use_observed`, `scores`, `weighted_score`, `reviewer_notes`, `status`.

## 8. Analysis plan
Report:
- Mean weighted score by platform and category.
- Criterion-level means.
- Completion/missing-response counts.
- Question-level comparisons.
- Short qualitative examples of strengths and weaknesses, without cherry-picking.
With only ten questions, include raw counts and avoid claims of statistical significance.

## 9. Ethics, privacy and transparency
Do not submit personal, confidential, copyrighted or sensitive data. Use only the benchmark prompts. Follow each platform's terms. Do not publish account details, private conversation data or secrets. Preserve response provenance and state any edits or truncation.

## 10. Reproducibility
Publish the prompt dataset, rubric, analysis code, anonymised/appropriately shareable observations and README. Record a release/version identifier and test dates. Note that model behaviour can change over time.

## 11. Limitations
This pilot uses a small, manually administered set of prompts. Interface settings, model routing, sampling variability and evaluator subjectivity may affect outcomes. The benchmark is educational and exploratory, not a certification or universal leaderboard.
