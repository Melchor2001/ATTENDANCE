import { supabase } from './supabase';

export type AttendanceRow = {
  id: number | string;
  user_id: string;
  timestamp: string;
  status?: string | null;
  image_url?: string | null;
};

export type AttendanceRange = 'today' | '7days' | 'all';

function toISODateOnly(d: Date) {
  // YYYY-MM-DD
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export async function fetchAttendance(range: AttendanceRange): Promise<AttendanceRow[]> {
  const since = (() => {
    const now = new Date();
    if (range === 'today') {
      const start = new Date(now);
      start.setHours(0, 0, 0, 0);
      return start;
    }
    if (range === '7days') {
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }
    return null;
  })();

  let query = supabase.from('attendance').select('*');
  if (since) {
    // timestamp is stored as ISO string; lexicographic compare works
    query = query.gte('timestamp', since.toISOString());
  }

  const { data, error } = await query.order('timestamp', { ascending: false });
  if (error) throw error;
  return (data ?? []) as AttendanceRow[];
}

// ==========================================
//            NEW ADMINISTRATIVE CRUD
// ==========================================

/**
 * CRUD - UPDATE: Modifies the status flag of a specific log record.
 * Used when an Admin explicitly overrides or fixes an entry state.
 */
export async function updateAttendanceStatus(id: number | string, newStatus: string): Promise<void> {
  const { error } = await supabase
    .from('attendance')
    .update({ status: newStatus })
    .eq('id', id);

  if (error) throw error;
}

/**
 * CRUD - DELETE: Permanently drops a single logged log row via its ID identifier
 * AND purges its corresponding physical image from Supabase Storage.
 */
export async function deleteAttendanceLog(id: number | string, imageUrl: string | null | undefined): Promise<void> {
  // 1. If an image URL exists, clear it out of the storage bucket first
  if (imageUrl) {
    try {
      // Decode the URL string to safely resolve encoded characters (like %20 or symbols)
      const decodedUrl = decodeURIComponent(imageUrl);
      
      const bucketKeyword = '/attendance-photos/';
      let fileName = '';

      // Isolate the pure filename by stripping the preceding storage path domains
      if (decodedUrl.includes(bucketKeyword)) {
        fileName = decodedUrl.split(bucketKeyword)[1];
      } else {
        const urlParts = decodedUrl.split('/');
        fileName = urlParts[urlParts.length - 1];
      }

      // Drop any trailing cache busters or token timestamps (e.g., ?t=...)
      fileName = fileName.split('?')[0];

      console.log('Attempting storage deletion for filename:', fileName);

      if (fileName) {
        const { error: storageErr } = await supabase.storage
          .from('attendance-photos')
          .remove([fileName]);

        if (storageErr) {
          console.error('Supabase Storage error response:', storageErr.message);
        } else {
          console.log('Successfully removed image blob from storage bucket:', fileName);
        }
      }
    } catch (storageErr) {
      console.error('Failed to parse or remove image asset from storage bucket:', storageErr);
    }
  }

  // 2. Delete the row text data from the database ledger table
  const { error } = await supabase
    .from('attendance')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

/**
 * CRUD - DELETE ALL: Completely purges all records from the attendance table.
 * Designed for administrative maintenance or resetting data cycles.
 */
export async function clearAllAttendanceLogs(): Promise<void> {
  const { error } = await supabase
    .from('attendance')
    .delete()
    .neq('id', 0); // Deletes every row where ID is not 0 (effectively matching everything)

  if (error) throw error;
}