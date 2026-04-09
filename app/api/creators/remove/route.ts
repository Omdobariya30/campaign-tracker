import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import { Post } from '@/models/Post';

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const { creator_name } = await req.json();
    
    if (!creator_name) {
      return NextResponse.json({ success: false, error: 'Missing creator_name parameter' }, { status: 400 });
    }

    // Delete all posts associated with this creator
    const result = await Post.deleteMany({ creator_name });
    
    return NextResponse.json({ success: true, deletedCount: result.deletedCount });
  } catch(error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
