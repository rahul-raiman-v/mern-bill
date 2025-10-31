// Helper function to get date in YYYY-MM-DD format
export const getISODate = (date: Date) => {
  return date.toISOString().split('T')[0];
};