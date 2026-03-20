# Golden Set Evals

This document defines how TurPhoto builds and uses an automated offline benchmark for `analysis -> generation -> QA`.

## Goal

Use positive and negative production examples to improve prompts, analysis instructions, and QA rules without generating extra images for the user, without online learning in production, and without requiring manual eval work.

## Core datasets

- `evals/golden-set-candidates.generated.json`
  - Automatically mined production candidates with automated labels and source metadata.
- `evals/golden-set-pilot.v1.json`
  - First 20-case automated smoke slice for taxonomy and coverage sanity.
- `evals/golden-set-v1.json`
  - Main 72-case benchmark used for automated regression checks.

## Schemas

- `evals/golden-set-candidates.schema.json`
- `evals/golden-set.schema.json`
- `evals/golden-set-taxonomy.v1.json`

## Labeling model

Each golden-set case stores:

- expected analysis truth
- preservation contract
- review label
- observed run snapshot

### Review labels

- `pass`
  - Same car, same shot family, same orientation, same framing intent, no critical structural drift.
- `warning`
  - Output is usable, but has minor issues such as slightly weak lighting match or low-confidence QA concerns.
- `fail`
  - Any critical drift in orientation, pose, shot family, crop, identity, generation, trim, interior layout, badges, or trunk geometry.

## Taxonomy usage

The taxonomy in `evals/golden-set-taxonomy.v1.json` is frozen for v1 benchmark comparisons.

Use:

- one `primaryFailureTag`
- optional `secondaryFailureTag`

Do not invent ad-hoc tags inside case files. Extend the taxonomy intentionally in a new version when needed.

## Selection rules

The benchmark should cover:

- exterior hero shots
- side profiles
- rear views
- interior layouts
- dashboard closeups
- trunk shots
- Tesla-heavy real traffic plus some non-Tesla sanity cases

### Desired composition of v1

- 72 cases total
- mixed pass/warning/fail
- easy / medium / hard difficulty
- strong coverage of `front_3_4`, `driver_side`, `passenger_side`, `rear_3_4`, `rear`, `dashboard_closeup`, `front_seats`, `back_seats_from_front_side`, `view_from_front_door`, `trunk`

## Mining from production

Candidate mining uses:

- `photo_jobs.qa`
- `photo_jobs.output_quality`
- `photo_jobs.policy`
- `photo_sets.photos_json[index].feedback_summary`
- `photo_sets.photos_json[index].retry_instructions`
- `photo_sets.photos_json[index].failure_corpus_entry`

Automated labels are derived from production signals only. They are useful for regression tracking and prompt/QA tuning, but they are not model training data and they do not create online learning.

## Benchmark metrics

Track:

- `pass_rate`
- `warning_rate`
- `fail_rate`
- `retry_rate`
- `drift_rate`
- `analysis_accuracy_rate`
- `orientation_preservation_rate`
- `shot_family_preservation_rate`
- `crop_preservation_rate`
- `badge_preservation_rate`
- `interior_layout_preservation_rate`
- `qa_false_positive_rate`
- `qa_false_negative_rate`
- `avg_same_vehicle_score`
- `avg_same_model_score`
- `avg_lighting_match_score`
- `avg_scene_consistency_score`

Review by slices:

- shot type
- difficulty
- make
- silver label

## Promotion rule

Do not promote prompt or QA changes only because the global average improved.

A change is acceptable only if:

- global pass quality improves or holds
- critical slices do not regress
- orientation, pose, and framing remain stable
- dashboard and interior slices do not regress

## Automation model

There is no manual review step in the benchmark flow.

The benchmark is rebuilt automatically from production signals using:

- `photo_jobs.qa.decision`
- `photo_jobs.qa.*` preservation signals
- `photo_jobs.output_quality.*`
- retry classes and failure corpus entries
- selection quotas by shot type and difficulty

Current auto-label rules:

- `pass`
  - `qa.decision === "pass"`
  - or `qa.decision === "pass_with_warning"` when the warning is only `qa_error` and there are no hard blocks
- `warning`
  - `qa.decision === "pass_with_warning"`
  - or unknown/partial cases with strong output score fallback
- `fail`
  - `qa.decision === "retry"` or `qa.decision === "fail"`

## Eval Review Gate

The recommended decision flow is:

1. Run a fresh eval review.
2. Compare the latest run against the accepted baseline.
3. Read the suggested focus areas.
4. A human decides whether the change is safe to deploy.

This gate does not edit prompts, rules, or QA automatically.
It does not deploy automatically.

### Review statuses

- `safe_to_review`
  - No critical regressions were detected. Human review can proceed.
- `regression_detected`
  - Regressions were detected and should be reviewed before deploy.
- `deploy_not_recommended`
  - Blocking regressions were detected. Do not push to `main`.

### Regression policy

The regression gate is configured in:

- `evals/regression-policy.v1.json`

It tracks:

- overall metrics such as `passRate`, `orientationPreservationRate`, `shotFamilyPreservationRate`, `cropPreservationRate`, `interiorLayoutPreservationRate`
- protected shot slices such as `front_3_4`, `rear`, `trunk`, `dashboard_closeup`, `dashboard_mid_backseat`, `back_seats_from_front_side`

### Proposal generation

The review flow generates suggestions for where to look when regressions appear.
These proposals are heuristics for human review, not auto-edits.

Likely target files include:

- `app/api/detect-car/route.ts`
- `lib/turo-enhance.ts`
- `lib/output-qa.ts`

## Commands

Bootstrap candidates from production:

```bash
npm run eval:mine
```

Build pilot and v1 manifests from mined candidates:

```bash
npm run eval:bootstrap
```

Rebuild the full automated suite end to end:

```bash
npm run eval:refresh
```

Run the full human review flow:

```bash
npm run eval:review
```

Compare the latest review run against baseline:

```bash
npm run eval:compare
```

Generate adjustment proposals from the latest comparison:

```bash
npm run eval:propose
```

Run the offline benchmark report:

```bash
npm run eval:golden
```

Run the pilot report:

```bash
npm run eval:pilot
```

Write a JSON report:

```bash
node scripts/run-offline-evals.mjs evals/golden-set-v1.json --json evals/reports/golden-set-v1-baseline.json
```

### Review artifacts

The review flow writes separate run artifacts so the accepted baseline can remain stable:

- `evals/reports/golden-set-pilot-run.json`
- `evals/reports/golden-set-v1-run.json`
- `evals/reports/golden-set-review-suite.json`
- `evals/reports/golden-set-pilot-compare.json`
- `evals/reports/golden-set-pilot-compare.md`
- `evals/reports/golden-set-compare.json`
- `evals/reports/golden-set-compare.md`
- `evals/reports/golden-set-proposals.json`
- `evals/reports/golden-set-proposals.md`
- `evals/reports/golden-set-review.json`
- `evals/reports/golden-set-review.md`

## Guardrails

- Do not automatically reuse retry instructions across unrelated user photos.
- Do not treat a small number of weird cases as global truth.
- Do not mix raw production logs directly into the golden set without deterministic filtering and quotas.
- Keep the benchmark reproducible from scripts so the same pipeline can be rerun without manual editing.
- Do not auto-apply prompt or QA changes from proposal output.
- Do not push to `main` when the review status is `deploy_not_recommended`.
