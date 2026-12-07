export const ranks = ['Cyber Initiate', 'Network Explorer', 'Terminal Operator', 'Security Analyst', 'Vulnerability Researcher', 'Penetration Tester', 'Cyber Specialist', 'Cyber Architect'];
export const thresholds = [0, 100, 250, 450, 700, 1000, 1400, 2000];

export function learnerRank(xp: number) {
  const level = thresholds.filter(threshold => xp >= threshold).length - 1;
  return { level, name: ranks[level], floor: thresholds[level], next: thresholds[level + 1] };
}

export function dayKey(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export function daysEndingToday(count: number, today = new Date()) {
  return Array.from({ length: count }, (_, index) => {
    const day = new Date(today);
    day.setDate(day.getDate() - count + index + 1);
    return dayKey(day);
  });
}

export function activityStreak(days: Record<string, number>, now = new Date()) {
  const current = new Date(now);
  if (!days[dayKey(current)]) current.setDate(current.getDate() - 1);
  let streak = 0;
  while (days[dayKey(current)]) {
    streak++;
    current.setDate(current.getDate() - 1);
  }
  return streak;
}

export interface Project { id: string; name: string; category: string; description: string; link: string; }
export interface Profile {
  name: string; about: string; skills: string; education: string; journey: string;
  research: string; certifications: string; contact: string; github: string;
}
export const blankProfile: Profile = { name: 'Indal', about: '', skills: '', education: '', journey: '', research: '', certifications: '', contact: '', github: '' };
export function safeLink(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.href : '';
  } catch { return ''; }
}

export const reportFields = [
  ['title', 'Report title'], ['summary', 'Executive summary'], ['scope', 'Assessment scope'],
  ['authorization', 'Authorization'], ['method', 'Methodology'], ['findings', 'Findings'],
  ['severity', 'Severity'], ['cvss', 'CVSS score'], ['description', 'Technical description'],
  ['evidence', 'Evidence'], ['impact', 'Business impact'], ['remediation', 'Remediation'],
  ['retest', 'Retest results'], ['conclusion', 'Conclusion']
] as const;
export type Report = Record<typeof reportFields[number][0], string>;
export function newReport(template: string): Report {
  const incident = template === 'Incident investigation';
  return { title: template, summary: '', scope: incident ? 'Synthetic event timeline and evidence supplied by the exercise.' : 'Fictional lab systems named in the exercise briefing.', authorization: 'Limited to the synthetic training exercise.', method: incident ? 'Correlate evidence, establish impact, and verify containment.' : 'Review the configuration, document the control gap, and validate the proposed repair.', findings: '', severity: 'Unassessed', cvss: '', description: '', evidence: '', impact: '', remediation: '', retest: '', conclusion: '' };
}
export function toMarkdown(report: Report) {
  return ['# ' + (report.title || 'Untitled assessment'), 'Training report · Simulated laboratory', ...reportFields.slice(1).map(([key, label]) => '## ' + label + '\n\n' + (report[key] || 'Unspecified'))].join('\n\n') + '\n';
}
