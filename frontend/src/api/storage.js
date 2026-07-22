import { supabase, USE_SUPABASE } from './supabaseClient'

// Backs every image/video upload in the app (performer avatar/cover, account
// avatar, timeline posts). See the "media" bucket + its RLS policies at the
// bottom of supabase/schema.sql — files are stored under
// `${ownerId}/${folder}/...` so a signed-in user can only write inside their
// own folder (auth.uid() must match the first path segment), and the bucket
// itself is public so the resulting URL just works in an <img>/<video> tag
// with no auth needed to view it.
//
// In mock mode (no Supabase project configured) there's nowhere to actually
// persist the bytes, so this falls back to a local object URL exactly like
// the old behavior — harmless, since mock/demo data resets on every reload
// regardless of media.
export async function uploadMedia(file, folder, ownerId) {
  if (!USE_SUPABASE) {
    return URL.createObjectURL(file)
  }
  if (!ownerId) throw new Error('Cannot upload without a signed-in user.')

  const ext = file.name.includes('.') ? file.name.split('.').pop() : 'bin'
  const path = `${ownerId}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

  const { error } = await supabase.storage.from('media').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  })
  if (error) throw error

  const { data } = supabase.storage.from('media').getPublicUrl(path)
  return data.publicUrl
}
