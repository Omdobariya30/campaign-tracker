import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: Request) {
  try {
    const { creator_name } = await req.json();
    
    if (!creator_name) return NextResponse.json({ success: false, error: 'Missing creator_name parameter' }, { status: 400 });

    const { error } = await supabase.from('posts').delete().eq('creator_name', creator_name);
    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    
    return NextResponse.json({ success: true, deletedCount: 'All' });
  } catch(error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
