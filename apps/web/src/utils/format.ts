export const formatDate = (value: string | null) =>
  value ? new Date(value).toLocaleString() : '-';

export const formatDuration = (value: number | null) => {
  if (value === null) return '-';

  if (value < 1000) return `${value} ms`;

  return `${(value / 1000).toFixed(2)} s`;
};

export const formatValue = (value: unknown) => {
  if (value === null || value === undefined) return '-';

  if (typeof value === 'object') {
    return JSON.stringify(value);
  }

  return String(value);
};
