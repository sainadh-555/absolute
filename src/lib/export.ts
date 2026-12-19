import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  formatDecimal,
  type ScpaSummary,
  type SubjectDefinition,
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
  summary: ScpaSummary
): void {
  const headers = [
    'Course Code',
    'Subject Name',
    'Alias',
    'Pattern',
    'Credits',
    'Internal (/60)',
    'External (/80)',
    'Scaled External',
    'Practical (/40)',
    'Scaled Practical (/15)',
    'Final Total (/100)',
    'Subject Grade (Total / 100)',
    'Weighted Grade (Grade × Credits)',
    'Status',
  ];

  const rows = subjects.map((subj) => {
    const r = summary.resultsBySubjectId[subj.id];
    const status = r.isEligibleForScpa
      ? 'Completed'
      : !r.isMarksComplete
        ? `Incomplete (${r.missingFields.join(', ') || 'Invalid input'})`
        : 'Credits Unconfirmed';

    const scaledExtDisplay =
      r.scaledExternal !== null && r.scaledExternalMax !== null
        ? `${formatDecimal(r.scaledExternal, 2, 4)} / ${r.scaledExternalMax}`
        : 'N/A';

    const scaledPracDisplay =
      r.scaledPractical !== null && r.scaledPracticalMax !== null
        ? `${formatDecimal(r.scaledPractical, 2, 4)} / ${r.scaledPracticalMax}`
        : 'N/A';

    return [
      subj.code,
      subj.name,
      subj.alias ?? '',
      `Pattern ${subj.pattern}`,
      subj.credits ?? 'Unconfirmed',
      r.internal,
      r.external ?? 'N/A',
      scaledExtDisplay,
      r.practical ?? 'N/A',
      scaledPracDisplay,
      r.finalScore !== null ? formatDecimal(r.finalScore, 2, 4) : '',
      r.subjectGrade !== null ? formatDecimal(r.subjectGrade, 2, 4) : '',
      r.weightedGrade !== null ? formatDecimal(r.weightedGrade, 2, 4) : '',
      status,
    ];
  });

  const footerRows: Array<Array<string | number | null>> = [
    [],
    ['Summary', semesterLabel],
    [
      'Completed Subjects',
      `${summary.completedSubjectsCount} / ${summary.totalSubjectsCount}`,
    ],
    ['Completed Credits', summary.completedCredits],
    [
      'Total Weighted Grades',
      formatDecimal(summary.totalWeightedGrades, 2, 4),
    ],
    [
      'Final SCPA',
      summary.scpa !== null ? formatDecimal(summary.scpa, 2, 4) : 'N/A',
    ],
    [
      'Equivalent Percentage (%)',
      summary.creditWeightedPercentage !== null
        ? formatDecimal(summary.creditWeightedPercentage, 2, 2)
        : 'N/A',
    ],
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
  link.download = `R25-C25-SCPA-Report-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportResultsAsPdf(
  semesterLabel: string,
  subjects: SubjectDefinition[],
  summary: ScpaSummary
): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text('R25 C25 — II Year Semester SCPA Report', 40, 42);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `${semesterLabel}  |  Generated: ${new Date().toLocaleString()}  |  Subject Grade = Final Total / 100`,
    40,
    60
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(30, 41, 59);
  const scpaText =
    summary.scpa !== null ? formatDecimal(summary.scpa, 2, 4) : 'Incomplete';
  const pctText =
    summary.creditWeightedPercentage !== null
      ? `${formatDecimal(summary.creditWeightedPercentage, 2, 2)}%`
      : 'N/A';

  doc.text(
    `Final SCPA: ${scpaText}    |    Completed Credits: ${summary.completedCredits}    |    Total Weighted Grades: ${formatDecimal(summary.totalWeightedGrades, 2, 4)}    |    Equivalent %: ${pctText}`,
    40,
    84
  );

  const tableBody = subjects.map((subj) => {
    const r = summary.resultsBySubjectId[subj.id];
    const extDisplay =
      subj.pattern === 'B'
        ? 'N/A'
        : r.external !== null
          ? `${r.external}/80 (${r.scaledExternal !== null ? formatDecimal(r.scaledExternal, 2, 4) : '—'}/${r.scaledExternalMax})`
          : '—';
    const pracDisplay =
      subj.pattern === 'A'
        ? 'N/A'
        : subj.pattern === 'C'
          ? `${r.practical ?? '—'}/40 (${r.scaledPractical !== null ? formatDecimal(r.scaledPractical, 2, 4) : '—'}/15)`
          : `${r.practical ?? '—'}/40`;

    return [
      subj.code,
      subj.alias ? `${subj.name} (${subj.alias})` : subj.name,
      `Pat ${subj.pattern === 'A' ? '1' : subj.pattern === 'B' ? '2' : '3'}`,
      subj.credits !== null ? String(subj.credits) : 'Unconfirmed',
      r.internal !== null ? `${r.internal}/60` : '—',
      extDisplay,
      pracDisplay,
      r.finalScore !== null
        ? `${formatDecimal(r.finalScore, 2, 4)}/100`
        : 'Incomplete',
      r.subjectGrade !== null ? formatDecimal(r.subjectGrade, 2, 4) : '—',
      r.weightedGrade !== null ? formatDecimal(r.weightedGrade, 2, 4) : '—',
    ];
  });

  autoTable(doc, {
    startY: 100,
    head: [
      [
        'Code',
        'Subject',
        'Pattern',
        'Cr',
        'Internal',
        'External (Scaled)',
        'Practical (Scaled)',
        'Final Total',
        'Subject Grade',
        'Grade × Cr',
      ],
    ],
    body: tableBody,
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 4.5, textColor: [30, 41, 59] },
    headStyles: {
      fillColor: [79, 70, 229],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    columnStyles: {
      1: { cellWidth: 180 },
    },
  });

  doc.save(`R25-C25-SCPA-Report-${new Date().toISOString().slice(0, 10)}.pdf`);
}
