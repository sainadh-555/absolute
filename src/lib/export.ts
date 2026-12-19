import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type {
  CpaSummary,
  GradingScaleConfig,
  SubjectDefinition,
  TaConfig,
} from './calculator';

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) {
    return '';
  }
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportResultsAsCsv(
  semesterLabel: string,
  subjects: SubjectDefinition[],
  summary: CpaSummary,
  taConfig: TaConfig,
  gradingScale: GradingScaleConfig
): void {
  const headers = [
    'Course Code',
    'Subject Name',
    'Alias',
    'Pattern',
    'Credits',
    'Internal (/60)',
    'External (/80)',
    'Scaled External (/25)',
    'Practical (/40)',
    'Scaled Practical (/15)',
    'Combined (/140)',
    `TA (/${taConfig.maxMarks})`,
    'TA Score Contribution',
    'Final Score',
    'Max Score',
    'Percentage (%)',
    'Letter Grade',
    'Grade Point',
    'Weighted Grade Points',
    'Status',
  ];

  const rows = subjects.map((subj) => {
    const r = summary.resultsBySubjectId[subj.id];
    const status = r.isEligibleForCpa
      ? 'Completed'
      : !r.isMarksComplete
        ? `Incomplete (${r.missingFields.join(', ') || 'Invalid input'})`
        : !r.hasConfirmedCredits
          ? 'Credits Unconfirmed'
          : 'Unmatched Grade';

    return [
      subj.code,
      subj.name,
      subj.alias ?? '',
      `Category ${subj.pattern}`,
      subj.credits ?? 'Unconfirmed',
      r.internal,
      r.external ?? 'N/A',
      r.scaledExternalOutOf25 ?? 'N/A',
      r.practical ?? 'N/A',
      r.scaledPracticalOutOf15 ?? 'N/A',
      r.combinedOriginalOutOf140 ?? 'N/A',
      r.ta ?? '',
      r.taContributionToScore,
      r.finalScore ?? '',
      r.maxScore,
      r.percentage ?? '',
      r.gradeLetter ?? '',
      r.gradePoint ?? '',
      r.weightedGradePoints ?? '',
      status,
    ];
  });

  const footerRows: Array<Array<string | number | null>> = [
    [],
    ['Summary', semesterLabel],
    ['Completed Subjects', `${summary.completedSubjectsCount} / ${summary.totalSubjectsCount}`],
    ['Completed Credits', summary.completedCredits],
    ['Total Weighted Grade Points', summary.totalWeightedGradePoints],
    ['Final CPA', summary.cpa ?? 'N/A'],
    ['Credit-Weighted Average Marks (%)', summary.creditWeightedPercentage ?? 'N/A'],
    [
      'Grading Scale Status',
      gradingScale.isOfficialConfigured
        ? `Configured (${gradingScale.scaleName})`
        : 'Unconfirmed Example Scale',
    ],
    ['TA Method', `${taConfig.method} (Max: ${taConfig.maxMarks})`],
  ];

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
    ...footerRows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `R25-C25-GPA-Report-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportResultsAsPdf(
  semesterLabel: string,
  subjects: SubjectDefinition[],
  summary: CpaSummary,
  taConfig: TaConfig,
  gradingScale: GradingScaleConfig
): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text('R25 C25 — II Year Semester GPA / CPA Report', 40, 42);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `${semesterLabel}  |  Generated: ${new Date().toLocaleString()}  |  TA Max: ${taConfig.maxMarks} (${taConfig.method})`,
    40,
    60
  );

  doc.setFontSize(9.5);
  doc.setTextColor(
    gradingScale.isOfficialConfigured ? 22 : 180,
    gradingScale.isOfficialConfigured ? 101 : 83,
    gradingScale.isOfficialConfigured ? 52 : 9
  );
  doc.text(
    gradingScale.isOfficialConfigured
      ? `Grading Scale: ${gradingScale.scaleName} (Marked Official)`
      : 'Notice: Using Example Grading Scale — Official college grading boundaries have not been confirmed.',
    40,
    76
  );

  // Summary boxes text line
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(30, 41, 59);
  const cpaText =
    summary.cpa !== null
      ? `${summary.cpa.toFixed(2)} / ${summary.maxPossibleGradePoint}`
      : 'Incomplete';
  const pctText =
    summary.creditWeightedPercentage !== null
      ? `${summary.creditWeightedPercentage.toFixed(2)}%`
      : 'N/A';

  doc.text(
    `Final CPA: ${cpaText}    |    Completed Credits: ${summary.completedCredits}    |    Weighted Grade Points: ${summary.totalWeightedGradePoints}    |    Credit-Weighted Marks %: ${pctText}`,
    40,
    98
  );

  const tableBody = subjects.map((subj) => {
    const r = summary.resultsBySubjectId[subj.id];
    const extDisplay =
      subj.pattern === 'B'
        ? 'N/A'
        : subj.pattern === 'C'
          ? `${r.external ?? '—'}/80 (${r.scaledExternalOutOf25 ?? '—'}/25)`
          : `${r.external ?? '—'}/80`;
    const pracDisplay =
      subj.pattern === 'A'
        ? 'N/A'
        : subj.pattern === 'C'
          ? `${r.practical ?? '—'}/40 (${r.scaledPracticalOutOf15 ?? '—'}/15)`
          : `${r.practical ?? '—'}/40`;

    return [
      subj.code,
      subj.alias ? `${subj.name} (${subj.alias})` : subj.name,
      `Cat ${subj.pattern}`,
      subj.credits !== null ? String(subj.credits) : 'Unconfirmed',
      r.internal !== null ? `${r.internal}/60` : '—',
      extDisplay,
      pracDisplay,
      r.ta !== null ? `${r.ta}/${taConfig.maxMarks}` : '—',
      r.finalScore !== null ? `${r.finalScore}/${r.maxScore}` : 'Incomplete',
      r.percentage !== null ? `${r.percentage}%` : '—',
      r.gradeLetter ?? '—',
      r.gradePoint !== null ? String(r.gradePoint) : '—',
      r.weightedGradePoints !== null ? String(r.weightedGradePoints) : '—',
    ];
  });

  autoTable(doc, {
    startY: 112,
    head: [
      [
        'Code',
        'Subject',
        'Cat',
        'Cr',
        'Internal',
        'External (Scaled)',
        'Practical (Scaled)',
        'TA',
        'Score',
        '%',
        'Grade',
        'GP',
        'GP×Cr',
      ],
    ],
    body: tableBody,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 4, textColor: [30, 41, 59] },
    headStyles: {
      fillColor: [79, 70, 229],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    columnStyles: {
      1: { cellWidth: 155 },
    },
  });

  doc.save(`R25-C25-GPA-Report-${new Date().toISOString().slice(0, 10)}.pdf`);
}
