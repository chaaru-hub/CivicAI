import { CivicIssue } from '../types';

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  duplicateCount: number;
  matchingIssues: CivicIssue[];
  primaryIssueId?: string;
  reason?: string;
}

/**
 * Check if a complaint has duplicates (same category in the same location/ward)
 */
export function checkDuplicateLocation(targetIssue: CivicIssue, allIssues: CivicIssue[]): DuplicateCheckResult {
  if (!targetIssue || !allIssues || allIssues.length === 0) {
    return { isDuplicate: false, duplicateCount: 1, matchingIssues: [] };
  }

  const matches = allIssues.filter((other) => {
    if (other.id === targetIssue.id) return false;

    // 1. Same category (e.g. pothole, garbage, manhole)
    const sameCategory = other.category === targetIssue.category || (other.title && targetIssue.title && other.title.toLowerCase().includes(targetIssue.category));

    // 2. Location match: Ward or Address or GPS proximity
    const targetWardStr = (targetIssue.ward || '').toLowerCase().trim();
    const otherWardStr = (other.ward || '').toLowerCase().trim();
    const sameWard = targetWardStr && otherWardStr && targetWardStr === otherWardStr;

    const targetAddrStr = (targetIssue.address || '').toLowerCase().trim();
    const otherAddrStr = (other.address || '').toLowerCase().trim();
    const sameAddress =
      targetAddrStr &&
      otherAddrStr &&
      (targetAddrStr.includes(otherAddrStr) || otherAddrStr.includes(targetAddrStr));

    const closeGeoDistance =
      other.lat != null &&
      targetIssue.lat != null &&
      Math.abs(other.lat - targetIssue.lat) < 0.015 &&
      Math.abs((other.lng || 0) - (targetIssue.lng || 0)) < 0.015;

    const highAiDuplicate = (targetIssue.aiDetection?.duplicateScore || 0) > 40;

    return sameCategory && (sameWard || sameAddress || closeGeoDistance || highAiDuplicate);
  });

  if (matches.length > 0) {
    return {
      isDuplicate: true,
      duplicateCount: matches.length + 1,
      matchingIssues: matches,
      primaryIssueId: matches[0].id,
      reason: `⚠️ CAUTION: ${targetIssue.category.toUpperCase()} reported ${matches.length + 1}x at this location`
    };
  }

  return { isDuplicate: false, duplicateCount: 1, matchingIssues: [] };
}
