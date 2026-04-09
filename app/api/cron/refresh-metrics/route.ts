import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import { Post } from '@/models/Post';

export async function GET(req: Request) {
  // Simple auth for cron: in production, you would check an Authorization header 
  // matching a cron secret. E.g. process.env.CRON_SECRET

  try {
    await connectToDatabase();
    
    // Find posts tracked to be refreshed (e.g. all of them for this demo, or older than 6 hours)
    const posts = await Post.find({});

    let updatedCount = 0;

    for (const post of posts) {
      // In a real application, we would call the Instagram scraper API here
      // For the mock, we will just simulate a slight increase in engagement
      
      const newLikes = post.likes + Math.floor(Math.random() * 50);
      const newComments = post.comments + Math.floor(Math.random() * 5);
      const newViews = post.views + Math.floor(Math.random() * 100);
      const newEngRate = ((newLikes + newComments) / newViews) * 100;

      await Post.updateOne(
        { _id: post._id },
        { 
          $set: {
            likes: newLikes,
            comments: newComments,
            views: newViews,
            engagement_rate: parseFloat(newEngRate.toFixed(2)),
            last_updated: new Date()
          }
        }
      );
      updatedCount++;
    }

    return NextResponse.json({ success: true, message: `Successfully refreshed ${updatedCount} posts.` });
  } catch(error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
