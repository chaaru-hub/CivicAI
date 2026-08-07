import { supabase } from './supabaseClient';
import { CivicIssue } from '../types';

// Cloud JSON Blob endpoint as fallback persistent storage across computers
const CLOUD_SYNC_ENDPOINT = 'https://jsonblob.com/api/jsonBlob/019fdadf-a085-7228-836b-7b06b82902f1';

let realtimeChannel: any = null;

export type SyncCallback = (issues: CivicIssue[], newIssue?: CivicIssue) => void;

/**
 * Initialize Cross-Computer Real-Time Supabase WebSocket Subscription & Cloud Sync
 */
export function initCrossComputerSync(onSyncReceived: SyncCallback): () => void {
  // 1. Subscribe to Supabase Realtime WebSockets Channel
  try {
    realtimeChannel = supabase.channel('civicai_cross_device_sync', {
      config: { broadcast: { self: false } }
    });

    realtimeChannel
      .on('broadcast', { event: 'SYNC_ISSUES' }, (payload: any) => {
        if (payload?.payload?.issues && Array.isArray(payload.payload.issues)) {
          console.log('⚡ Received real-time complaint update via Supabase WebSockets:', payload.payload);
          onSyncReceived(payload.payload.issues, payload.payload.newIssue);
        }
      })
      .subscribe((status: string) => {
        if (status === 'SUBSCRIBED') {
          console.log('✅ Connected to global cross-computer Supabase Realtime channel!');
        }
      });
  } catch (err) {
    console.warn('Supabase Realtime subscription error:', err);
  }

  // 2. Fetch complaints from cloud database on startup
  fetchCloudIssues().then((cloudIssues) => {
    if (cloudIssues && cloudIssues.length > 0) {
      onSyncReceived(cloudIssues);
    }
  });

  // 3. Periodic Background Sync (every 10s) to fetch new complaints posted from other computers
  const intervalId = setInterval(async () => {
    const cloudIssues = await fetchCloudIssues();
    if (cloudIssues && cloudIssues.length > 0) {
      onSyncReceived(cloudIssues);
    }
  }, 10000);

  return () => {
    if (realtimeChannel) {
      try {
        supabase.removeChannel(realtimeChannel);
      } catch (e) { }
    }
    clearInterval(intervalId);
  };
}

/**
 * Fetch shared complaints array from Cloud Storage / Supabase DB
 */
export async function fetchCloudIssues(): Promise<CivicIssue[] | null> {
  // Try Supabase Database table if available
  try {
    const { data, error } = await supabase.from('civic_issues').select('data');
    if (!error && data && data.length > 0) {
      return data.map((row: any) => row.data);
    }
  } catch (e) { }

  // Fallback to Cloud JSON Blob store
  try {
    const res = await fetch(CLOUD_SYNC_ENDPOINT, {
      headers: { 'Accept': 'application/json' }
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return data;
      }
    }
  } catch (e) {
    console.warn('Failed to fetch issues from cloud store:', e);
  }

  return null;
}

/**
 * Broadcast updates to all connected computers worldwide via Supabase WebSockets & Cloud Storage
 */
export async function broadcastCrossComputerUpdate(allIssues: CivicIssue[], newIssue?: CivicIssue) {
  // A. Broadcast over Supabase WebSockets (Instant <100ms sync across devices)
  try {
    if (realtimeChannel) {
      realtimeChannel.send({
        type: 'broadcast',
        event: 'SYNC_ISSUES',
        payload: { issues: allIssues, newIssue }
      });
    }
  } catch (err) {
    console.warn('Supabase Realtime broadcast error:', err);
  }

  // B. Upsert into Supabase DB table `civic_issues` if available
  try {
    if (newIssue) {
      await supabase.from('civic_issues').upsert({
        id: newIssue.id,
        data: newIssue,
        created_at: new Date().toISOString()
      });
    }
  } catch (e) { }

  // C. Save full issues array to Cloud Storage for persistent multi-device access
  try {
    await fetch(CLOUD_SYNC_ENDPOINT, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(allIssues)
    });
  } catch (err) {
    console.warn('Failed to update cloud store:', err);
  }
}
