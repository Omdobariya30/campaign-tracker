import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import { Campaign } from '@/models/Campaign';
import { Post } from '@/models/Post';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await connectToDatabase();
  const { id } = await params;
  const campaign = await Campaign.findById(id);
  if (!campaign) return NextResponse.json({ success: false }, { status: 404 });
  
  const posts = await Post.find({ campaign_id: id }).sort({ date_added: -1 });
  return NextResponse.json({ success: true, data: { ...campaign.toObject(), posts } });
}
