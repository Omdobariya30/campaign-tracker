import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import { Campaign } from '@/models/Campaign';

export async function GET() {
  await connectToDatabase();
  const campaigns = await Campaign.find({}).sort({ createdAt: -1 });
  return NextResponse.json({ success: true, count: campaigns.length, data: campaigns });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    await connectToDatabase();
    const campaign = await Campaign.create(body);
    return NextResponse.json({ success: true, data: campaign }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
