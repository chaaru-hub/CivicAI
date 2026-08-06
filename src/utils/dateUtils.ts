/**
 * Formats an ISO date string or Date object into a readable Date and Time string.
 * Example output: "Aug 6, 2026, 10:24 AM"
 */
export const formatDateTime = (dateStr?: string): string => {
  if (!dateStr) return 'N/A';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  } catch {
    return dateStr;
  }
};

/**
 * Formats an ISO date string into a Date only string.
 * Example output: "Aug 6, 2026"
 */
export const formatDateOnly = (dateStr?: string): string => {
  if (!dateStr) return 'N/A';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
};

/**
 * Formats an ISO date string into a Time only string.
 * Example output: "10:24 AM"
 */
export const formatTimeOnly = (dateStr?: string): string => {
  if (!dateStr) return 'N/A';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  } catch {
    return dateStr;
  }
};

/**
 * Returns the work progress percentage (0 - 100%) for a given civic issue.
 */
export const getIssueProgress = (issue?: { status?: string; progressPercentage?: number }): number => {
  if (!issue) return 0;
  if (typeof issue.progressPercentage === 'number') {
    return Math.min(100, Math.max(0, issue.progressPercentage));
  }
  switch (issue.status) {
    case 'submitted':
      return 20;
    case 'verified':
      return 40;
    case 'assigned':
      return 60;
    case 'in_progress':
      return 80;
    case 'resolved':
      return 100;
    case 'rejected':
      return 0;
    default:
      return 25;
  }
};

