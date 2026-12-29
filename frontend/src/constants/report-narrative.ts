export const reportNarrativeContent = {
  findings: (count: number) => `We found ${count} ${count === 1 ? 'item' : 'items'} to improve on your website and public business information.`,
  noFindings: 'We found no issues in the items we checked.',
  score: (score: number) => `Your overall score is ${score} out of 100.`,
  partial: 'Some checks could not be completed, so this report covers only what we could confirm.',
  minimumLength: 20,
  maximumLength: 1200,
  tooShort: 'Write at least 20 characters.',
  tooLong: 'Keep the summary under 1,200 characters.',
};
