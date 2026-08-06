import { CivicIssue } from '../types';
import { supabase } from './supabaseClient';

/**
 * Universal Multi-Device Real-Time Synchronization Service
 * Uses Supabase Realtime & Cloud Broadcast to instantly send reports from System A to Admin Portal on System B.
 */

// Supabase Realtime Global Broadcast Channel
let globalRealtimeChannel: any = null;

export function initializeRealtimeCloudSync(
  onNewIssueReceived: (issue: CivicIssue) => void,
  onIssuesSynced: (issues: CivicIssue[]) => void
) {
  try {
    if (!globalRealtimeChannel) {
      globalRealtimeChannel = supabase.channel('civicai_global_realtime_v2', {
        config: {
          broadcast: { self: true }
        }
      });

      globalRealtimeChannel
        .on('broadcast', { event: 'SUBMIT_NEW_ISSUE' }, (payload: any) => {
          if (payload.payload?.issue) {
            onNewIssueReceived(payload.payload.issue);
          }
        })
        .on('broadcast', { event: 'UPDATE_ALL_ISSUES' }, (payload: any) => {
          if (Array.isArray(payload.payload?.issues)) {
            onIssuesSynced(payload.payload.issues);
          }
        })
        .subscribe();
    }
  } catch (err) {
    console.warn('Realtime channel init warning:', err);
  }
}

export function broadcastNewIssueToCloud(issue: CivicIssue, allIssues: CivicIssue[]) {
  try {
    // Save to localStorage
    localStorage.setItem('civicai_issues', JSON.stringify(allIssues));

    // 1. Broadcast via Supabase Realtime (Works globally across all devices & Vercel links)
    if (globalRealtimeChannel) {
      globalRealtimeChannel.send({
        type: 'broadcast',
        event: 'SUBMIT_NEW_ISSUE',
        payload: { issue, issues: allIssues }
      });
    }

    // 2. Broadcast via Local Browser Channel
    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel('civicai_live_sync');
      bc.postMessage({ type: 'SYNC_ISSUES', issues: allIssues, newIssue: issue });
      bc.close();
    }
  } catch (err) {
    console.error('Error broadcasting issue:', err);
  }
}

export function broadcastAllIssuesToCloud(allIssues: CivicIssue[]) {
  try {
    localStorage.setItem('civicai_issues', JSON.stringify(allIssues));

    if (globalRealtimeChannel) {
      globalRealtimeChannel.send({
        type: 'broadcast',
        event: 'UPDATE_ALL_ISSUES',
        payload: { issues: allIssues }
      });
    }

    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel('civicai_live_sync');
      bc.postMessage({ type: 'SYNC_ISSUES', issues: allIssues });
      bc.close();
    }
  } catch (err) {
    console.error('Error broadcasting all issues:', err);
  }
}
