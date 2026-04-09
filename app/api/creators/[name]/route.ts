import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import { Post } from '@/models/Post';

export async function DELETE(req: Request, { params }: { params: Promise<{ name: string }> }) {
  try {
    await connectToDatabase();
    const { name } = await params;
    const decodedName = decodeURIComponent(name);
    
    // Delete all posts associated with this creator
    const result = await Post.deleteMany({ creator_name: decodedName });
    
    return NextResponse.json({ success: true, deletedCount: result.deletedCount });
  } catch(error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
