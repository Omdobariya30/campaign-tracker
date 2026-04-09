import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import OpenAI from 'openai';

export const dynamic = 'force-dynamic';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    const { data: campaign, error: cErr } = await supabase.from('campaigns').select('*').eq('id', id).single();
    const { data: posts, error: pErr } = await supabase.from('posts').select('*').eq('campaign_id', id);
    
    if (cErr || pErr || !campaign || !posts || posts.length === 0) {
      return NextResponse.json({ success: false, error: 'Not enough data or campaign not found.' }, { status: 400 });
    }

    const API_KEY = process.env.OPENAI_API_KEY;
    if (!API_KEY || API_KEY === 'mock_openai_api_key_here') {
      const totalLikes = posts.reduce((sum, p) => sum + (p.likes || 0), 0);
      const totalComments = posts.reduce((sum, p) => sum + (p.comments || 0), 0);
      return NextResponse.json({ 
        success: true, 
        data: { 
          summary: `Mock AI Summary for ${campaign.name}: This campaign involves ${posts.length} tracked posts. Together they have generated ${totalLikes} likes and ${totalComments} comments. This mock summary confirms that the AI integration pathway is fully functioning without consuming real OpenAI API credits.`,
          isMock: true
        } 
      });
    }

    const openai = new OpenAI({ apiKey: API_KEY });

    const promptData = posts.map(p => `- ${p.creator_name} on ${p.platform}: ${p.likes} likes, ${p.comments} comments, ${p.views} views. Caption snippet: "${(p.caption || '').substring(0, 50)}"`).join('\n');

    const completion = await openai.chat.completions.create({
      messages: [
        { role: "system", content: "You are a social media marketing expert analyzing campaign data. Provide a highly concise, 3-4 sentence professional summary of the campaign's overall performance, highlighting the top creator or best engaging metrics." },
        { role: "user", content: `Analyze this data for the campaign "${campaign.name}":\n\n${promptData}` }
      ],
      model: "gpt-3.5-turbo",
    });

    return NextResponse.json({ 
      success: true, 
      data: { 
        summary: completion.choices[0].message.content,
        isMock: false
      } 
    });

  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
