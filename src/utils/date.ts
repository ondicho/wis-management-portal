export const parseJavaDateArray = (arr: any): string => {
  if (typeof arr === 'string') return arr;
  if (!Array.isArray(arr)) return new Date().toISOString();
  // Format: [year, month, day, hour, minute, second, nanosecond]
  const [year, month, day, hour = 0, minute = 0, second = 0, ns = 0] = arr;
  const date = new Date(Date.UTC(year, month - 1, day, hour, minute, second, ns / 1000000));
  return date.toISOString();
};
