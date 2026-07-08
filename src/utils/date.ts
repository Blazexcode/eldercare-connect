// Date helper utilities implementation for ElderCare Connect

export const formatDate = (dateString: string): string => {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch (e) {
    return dateString;
  }
};

export const formatTime = (timeString: string): string => {
  if (!timeString) return 'N/A';
  // If time is in HH:MM:SS format, strip seconds
  const parts = timeString.split(':');
  if (parts.length >= 2) {
    return `${parts[0]}:${parts[1]}`;
  }
  return timeString;
};

export const getTodayDateString = (): string => {
  return new Date().toISOString().split('T')[0];
};
