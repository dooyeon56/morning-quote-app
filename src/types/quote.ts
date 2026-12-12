export const CATEGORIES = [
  { id: 'job-search', label: '취준/면접' },
  { id: 'first-job', label: '첫 출근/적응' },
  { id: 'recovery', label: '멘탈/회복' },
  { id: 'consistency', label: '꾸준함' },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];

export type Quote = {
  id: string;
  text: string;
  category: CategoryId;
};

export function categoryLabel(category: CategoryId): string {
  const match = CATEGORIES.find((item) => item.id === category);
  return match ? match.label : category;
}
