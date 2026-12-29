export const priorityFactors = [
  { key: 'opportunity', label: 'Opportunity', weight: 40, description: 'Room to improve, based on the overall audit score' },
  { key: 'completeness', label: 'Contact details', weight: 20, description: 'Phone and location provided' },
  { key: 'localPresence', label: 'Local presence', weight: 20, description: 'Public business listing matched' },
  { key: 'coverage', label: 'Audit coverage', weight: 20, description: 'Share of applicable checks completed' },
] as const;

export const leadPriorityContent = {
  title: 'How this score is calculated',
  scale: 'out of 100',
  weight: (weight: number) => `${weight}% weight`,
  note: 'The score updates when an audit finishes or contact details change.',
};
