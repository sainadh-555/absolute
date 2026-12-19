# R25 C25 II Year GPA / CPA Calculator

A modern, accurate GPA/CPA calculator built specifically for the **R25 C25 II Year** curriculum, implementing exact subject-wise examination pattern conversions, configurable TA marks, editable grading boundaries, credit-weighted CPA breakdown, and CSV/PDF export.

## Curriculum & Examination Patterns

### Subjects (R25 C25 II Year)
| Subject | Alias | Course Code | Credits | Pattern |
|---|---|---|---:|---|
| Probability Theory and Random Process | PTARP | `25MT206` | 4 | Category A |
| Semiconductor Physics and Devices | — | `25EC201` | 3 | Category C |
| Data Structures | — | `25CS201` | 4 | Category C |
| Design Thinking and Engineering Orientation | DTEO | `25EC202` | 1 | Category B |
| Signals and Systems | — | `25EC203` | 4 | Category C |
| Digital Electronics | — | `25EC204` | 4 | Category C |
| Network Theory | NTTHE | `25EC205` | 4 | Category A |
| Artificial Intelligence Tools and Lab Skills | AITLS | Configurable | Unconfirmed | Category B |

### Pattern Conversion Rules
- **Category A (No Practical Exam):** `Scaled Score = ((Internal + External) / 140) × 40` (Max `40`)
- **Category B (No External Exam):** `Subject Score = Internal + Practical` (Max `100`)
- **Category C (External + Practical):** `Subject Score = Internal + (External / 80) × 25 + (Practical / 40) × 15` (Max `100`)

### Final CPA Formula
```text
CPA = Σ (Subject Grade Point × Subject Credits) / Σ Subject Credits
```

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
