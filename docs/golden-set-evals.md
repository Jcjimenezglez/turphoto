# Golden Set Evals

This document defines how TurPhoto builds and uses a curated offline benchmark for `analysis -> generation -> QA`.

## Goal

Use positive and negative production examples to improve prompts, analysis instructions, and QA rules without generating extra images for the user and without online learning in production.

## Core datasets

- `evals/golden-set-candidates.generated.json`
  - Automatically mined production candidates with silver labels and source metadata.
- `evals/golden-set-pilot.v1.json`
  - First 20-case validation slice for taxonomy and rubric sanity.
- `evals/golden-set-v1.json`
  - Main 72-case benchmark used for regression checks.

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

### Confidence levels

- `silver`
  - Bootstrapped from production QA and job metadata.
- `gold`
  - Reviewed by a human and confirmed as canonical for benchmark use.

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

Silver labels are derived from production signals only. They are useful for bootstrapping, but not equivalent to human-reviewed benchmark truth.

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

## Commands

Bootstrap candidates from production:

```bash
npm run eval:mine
```

Build pilot and v1 manifests from mined candidates:

```bash
npm run eval:bootstrap
```

Run the offline benchmark report:

```bash
npm run eval:golden
```

Write a JSON report:

```bash
node scripts/run-offline-evals.mjs evals/golden-set-v1.json --json evals/reports/golden-set-v1-baseline.json
```

## Guardrails

- Do not automatically reuse retry instructions across unrelated user photos.
- Do not treat a small number of weird cases as global truth.
- Do not mix raw production logs directly into the golden set without curation.
- Prefer silver bootstrapping first, then upgrade the most important cases to gold review over time.
