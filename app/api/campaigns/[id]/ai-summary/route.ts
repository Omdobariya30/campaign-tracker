import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import { Campaign } from '@/models/Campaign';
import { Post } from '@/models/Post';
import OpenAI from 'openai';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const campaign = await Campaign.findById(id);
    const posts = await Post.find({ campaign_id: id });
    
    if (!campaign || posts.length === 0) {
      return NextResponse.json({ success: false, error: 'Not enough data' }, { status: 400 });
    }

    // Try OpenAI Call
    let summary = '';
    let isMock = false;
    const apiKey = process.env.OPENAI_API_KEY;

    const dataString = posts.map(p => `${p.creator_name}: ${p.likes} likes, ${p.views} views, caption: "${p.caption}"`).join('\n');

    if (apiKey && apiKey !== 'mock_openai_api_key_here') {
      const openai = new OpenAI({ apiKey });
      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{
          role: 'user', 
          content: `Analyze the following influencer campaign data for "${campaign.name}" and provide a 2-3 sentence summary highlighting the best creator, most viral post, and average performance. Data:\n\n${dataString}` 
        }]
      });
      summary = response.choices[0].message.content || 'Summary generated.';
    } else {
      isMock = true;
      const topPost = posts.reduce((prev, current) => (prev.likes > current.likes) ? prev : current);
      summary = `Campaign Performance Report:\nThe "${campaign.name}" campaign received strong engagement. The highest performing creator, ${topPost.creator_name}, generated over ${topPost.views.toLocaleString()} views. Engagement peaked dynamically with an overall successful reach.`;
    }

    return NextResponse.json({ success: true, data: { summary, isMock } });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
