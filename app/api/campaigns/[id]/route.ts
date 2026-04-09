import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const { data: campaign, error: cErr } = await supabase.from('campaigns').select('*').eq('id', id).single();
  if (cErr || !campaign) return NextResponse.json({ success: false }, { status: 404 });
  
  const { data: posts, error: pErr } = await supabase.from('posts').select('*').eq('campaign_id', id).order('date_added', { ascending: false });
  if (pErr) return NextResponse.json({ success: false, error: pErr.message }, { status: 500 });

  return NextResponse.json({ success: true, data: { ...campaign, posts: posts || [] } });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { error } = await supabase.from('campaigns').delete().eq('id', id);
  if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
