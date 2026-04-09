import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import { Post } from '@/models/Post';
import { Campaign } from '@/models/Campaign';

export async function GET() {
  await connectToDatabase();
  
  const posts = await Post.find({});
  const totalPosts = posts.length;
  
  if (totalPosts === 0) {
    return NextResponse.json({ 
      success: true, 
      data: { totalPosts: 0, totalLikes: 0, totalComments: 0, totalViews: 0, avgEngagement: 0, topPost: null, topCreator: null } 
    });
  }

  let totalLikes = 0;
  let totalComments = 0;
  let totalViews = 0;
  let topPost = posts[0];
  const creatorStats: Record<string, { likes: number, views: number, count: number }> = {};

  posts.forEach(p => {
    totalLikes += p.likes;
    totalComments += p.comments;
    totalViews += p.views;
    
    if (p.likes > topPost.likes) {
      topPost = p;
    }

    if (!creatorStats[p.creator_name]) {
      creatorStats[p.creator_name] = { likes: 0, views: 0, count: 0 };
    }
    creatorStats[p.creator_name].likes += p.likes;
    creatorStats[p.creator_name].views += p.views;
    creatorStats[p.creator_name].count += 1;
  });

  const avgEngagement = totalViews > 0 ? ((totalLikes + totalComments) / totalViews) * 100 : 0;
  
  let topCreator = null;
  let maxCreatorViews = -1;
  for (const [name, stats] of Object.entries(creatorStats)) {
    if (stats.views > maxCreatorViews) {
      maxCreatorViews = stats.views;
      topCreator = { name, ...stats };
    }
  }

  return NextResponse.json({
    success: true,
    data: {
      totalPosts,
      totalLikes,
      totalComments,
      totalViews,
      avgEngagement: parseFloat(avgEngagement.toFixed(2)),
      topPost,
      topCreator
    }
  });
}
