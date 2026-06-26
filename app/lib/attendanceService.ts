import { decode } from 'base64-arraybuffer';
import * as FileSystem from 'expo-file-system/legacy';
import { supabase } from './supabase';

export const logAttendance = async (userId: string, photoUri: string) => {
  // 1. Convert photo to base64
  const base64 = await FileSystem.readAsStringAsync(photoUri, { encoding: 'base64' });
  const fileName = `${userId}-${Date.now()}.jpg`;

  // 2. Upload image to Supabase Storage bucket 'attendance-photos'
  const { error: uploadError } = await supabase.storage
    .from('attendance-photos')
    .upload(fileName, decode(base64), { contentType: 'image/jpg' });

  if (uploadError) throw uploadError;

  // 3. Get Public URL
  const { data } = supabase.storage
    .from('attendance-photos')
    .getPublicUrl(fileName);

  // 4. Save record to 'attendance' table
  const { error: dbError } = await supabase
    .from('attendance')
    .insert([
      { 
        user_id: userId, 
        image_url: data.publicUrl,
        timestamp: new Date().toISOString() 
      }
    ]);
  if (dbError) throw dbError;
};