import { NextResponse } from 'next/server';
import { getAdminOrNull } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export async function POST(req: Request) {
  if (!(await getAdminOrNull())) return NextResponse.json({ error: 'Not allowed' }, { status: 403 });
  const file = (await req.formData().catch(() => null))?.get('file');
  if (!(file instanceof File)) return NextResponse.json({ error: 'No file received' }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return NextResponse.json({ error: 'Only JPG, PNG or WebP images are allowed' }, { status: 400 });
  if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: 'Image must be 5 MB or smaller' }, { status: 400 });

  const db = createAdminClient();
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
  const { error } = await db.storage.from('product-images').upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type, cacheControl: '31536000' });
  if (error) return NextResponse.json({ error: 'Upload failed. Check that the product-images bucket exists.' }, { status: 500 });
  return NextResponse.json({ url: db.storage.from('product-images').getPublicUrl(path).data.publicUrl });
}
