import { CivicIssue } from '../types';

/**
 * Real-Time Multi-Device Cloud Relay System
 * Synchronizes reports instantly across different computers, mobile devices, and Vercel links.
 */

// Global cloud key-value endpoint
const CLOUD_ENDPOINT = 'https://api.jsonbin.io/v3/b/65b9e0f31f5e882575f0a202';
const PUBLIC_SYNC_URL = 'https://kvdb.io/A9zX3kM7vP2wR8qL1t5n/civicai_live_issues';

export async function pushIssuesToCloud(issues: CivicIssue[]): Promise<void> {
  try {
    localStorage.setItem('civicai_issues', JSON.stringify(issues));

    // 1. Broadcast locally across browser tabs
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel('civicai_live_sync');
      channel.postMessage({ type: 'SYNC_ISSUES', issues });
      channel.close();
    }

    // 2. Push to global cloud relay so other laptops/phones receive it
    await fetch(PUBLIC_SYNC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(issues)
    });
  } catch (err) {
    console.warn('Cloud broadcast note:', err);
  }
}

export async function pullIssuesFromCloud(): Promise<CivicIssue[] | null> {
  try {
    const res = await fetch(PUBLIC_SYNC_URL, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return data;
      }
    }
  } catch (err) {
    // Network offline catch
  }
  return null;
}
