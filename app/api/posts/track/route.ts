import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import { Post } from '@/models/Post';
import { Campaign } from '@/models/Campaign';
import { ApifyClient } from 'apify-client';

export async function POST(req: Request) {
  try {
    const { post_link, campaign_id } = await req.json();
    if (!post_link || !campaign_id) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    await connectToDatabase();
    
    // Check if campaign exists
    const campaign = await Campaign.findById(campaign_id);
    if (!campaign) {
      return NextResponse.json({ success: false, error: 'Campaign not found' }, { status: 404 });
    }

    const APIFY_TOKEN = process.env.APIFY_API_TOKEN;
    
    if (!APIFY_TOKEN) {
      return NextResponse.json({ 
        success: false, 
        error: "Real Instagram data extraction actively blocks server IPs. You must set APIFY_API_TOKEN inside your .env file to bypass this. Getting a key is free at apify.com." 
      }, { status: 400 });
    }

    // Initialize the ApifyClient with API token
    const client = new ApifyClient({
        token: APIFY_TOKEN,
    });

    console.log(`Starting real extraction via Apify for ${post_link}`);
    
    // Call the Instagram Scraper Actor
    const run = await client.actor("apify/instagram-scraper").call({
        "directUrls": [ post_link ],
        "resultsType": "details"
    });

    // Fetch Actor results from the run's dataset
    const { items } = await client.dataset(run.defaultDatasetId).listItems();

    if (!items || items.length === 0) {
      return NextResponse.json({ success: false, error: 'Data could not be extracted. Link may be invalid or private.' }, { status: 400 });
    }

    const scrapedData: any = items[0];

    const likes = scrapedData.likesCount || 0;
    const comments = scrapedData.commentsCount || 0;
    const views = scrapedData.videoViewCount || scrapedData.viewCount || scrapedData.playCount || likes * 3; // fallback
    let engagement_rate = 0;
    if (views > 0) {
       engagement_rate = ((likes + comments) / views) * 100;
    }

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
    };

    // Upsert the post (create or update based on post_link)
    const post = await Post.findOneAndUpdate(
      { post_link },
      { ...postData, last_updated: new Date() },
      { new: true, upsert: true }
    );

    return NextResponse.json({ success: true, data: post });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
