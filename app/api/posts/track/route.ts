import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { ApifyClient } from 'apify-client';

export async function POST(req: Request) {
  try {
    const { post_link, campaign_id } = await req.json();
    if (!post_link || !campaign_id) return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });

    const { data: campaign, error: cErr } = await supabase.from('campaigns').select('id').eq('id', campaign_id).single();
    if (cErr || !campaign) return NextResponse.json({ success: false, error: 'Campaign not found' }, { status: 404 });

    const APIFY_TOKEN = process.env.APIFY_API_TOKEN;
    if (!APIFY_TOKEN) {
      return NextResponse.json({ 
        success: false, 
        error: "Real Instagram data extraction actively blocks server IPs. You must set APIFY_API_TOKEN inside your .env file." 
      }, { status: 400 });
    }

    const client = new ApifyClient({ token: APIFY_TOKEN });
    const run = await client.actor("apify/instagram-scraper").call({ directUrls: [ post_link ], resultsType: "details" });
    const { items } = await client.dataset(run.defaultDatasetId).listItems();

    if (!items || items.length === 0) return NextResponse.json({ success: false, error: 'Data could not be extracted.' }, { status: 400 });
    const scrapedData: any = items[0];

    const likes = scrapedData.likesCount || 0;
    const comments = scrapedData.commentsCount || 0;
    const views = scrapedData.videoViewCount || scrapedData.viewCount || scrapedData.playCount || likes * 3;
    let engagement_rate = 0;
    if (views > 0) engagement_rate = ((likes + comments) / views) * 100;

    const postData = {
      campaign_id,
      platform: 'Instagram',
      creator_name: scrapedData.ownerUsername || 'Unknown',
      post_link: scrapedData.url || post_link,
      caption: scrapedData.caption || '',
      likes,
      comments,
      views,
      engagement_rate: parseFloat(engagement_rate.toFixed(2)),
      last_updated: new Date().toISOString()
    };

    const { data: post, error: upsertErr } = await supabase.from('posts').upsert(postData, { onConflict: 'post_link' }).select().single();
    if (upsertErr) throw upsertErr;

    return NextResponse.json({ success: true, data: post });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
