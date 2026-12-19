# R25 C25 II Year SCPA Calculator

A modern, accurate SCPA calculator built specifically for the **R25 C25 II Year** curriculum, implementing exact subject-wise examination pattern conversions, direct decimal subject grades (`Total / Max Score`), credit-weighted SCPA breakdown, and CSV/PDF export.

## Curriculum & Examination Patterns

### Subjects (R25 C25 II Year — 25 Credits)
| Subject | Alias | Course Code | Credits | Pattern |
|---|---|---|---:|---|
| Probability Theory and Random Process | PTARP | `25MT206` | 4 | Pattern 1 (Cat A) |
| Semiconductor Physics and Devices | — | `25EC201` | 3 | Pattern 3 (Cat C) |
| Data Structures | — | `25CS201` | 4 | Pattern 3 (Cat C) |
| Design Thinking and Engineering Orientation | DTEO | `25EC202` | 1 | Pattern 2 (Cat B) |
| Signals and Systems | — | `25EC203` | 4 | Pattern 3 (Cat C) |
| Digital Electronics | — | `25EC204` | 4 | Pattern 3 (Cat C) |
| Network Theory | NTTHE | `25EC205` | 4 | Pattern 1 (Cat A) |
| Artificial Intelligence Tools and Lab Skills | AITLS | `AITLS` | 1 | Pattern 2 (Cat B) |

### Pattern Conversion Rules
- **Pattern 1 (Category A — No Practical Exam):** `Score = ((Internal + External) / 140) × 40` (Max `40`)
- **Pattern 2 (Category B — No External Exam):** `Score = Internal + Practical` (Max `100`)
- **Pattern 3 (Category C — External + Practical):** `Score = Internal + (External / 80) × 25 + (Practical / 40) × 15` (Max `100`)

### Direct Subject Grade & SCPA Formula
```text
Subject Grade = Total Subject Score / Max Subject Score  (e.g., 85 / 100 = 0.85)
SCPA = Σ (Subject Grade × Subject Credits) / Σ (Subject Credits)
```

All calculations preserve full decimal precision without intermediate rounding.

## Development & Verification

```bash
npm install
npm test
npm run lint
npm run build
npm run dev
```

## Deployment
Includes `.github/workflows/deploy.yml` for automatic deployment to GitHub Pages on push to `main`.
