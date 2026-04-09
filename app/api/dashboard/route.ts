import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { data: posts, error } = await supabase.from('posts').select('*');
  if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });

  if (!posts || posts.length === 0) {
    return NextResponse.json({
      success: true,
      data: { totalPosts: 0, totalLikes: 0, totalComments: 0, totalViews: 0, avgEngagement: 0, topPost: null, topCreator: null }
    });
  }

  const totals = posts.reduce((acc, p) => ({
    likes: acc.likes + (p.likes || 0),
    comments: acc.comments + (p.comments || 0),
    views: acc.views + (p.views || 0)
  }), { likes: 0, comments: 0, views: 0 });

  let topPost = posts[0];
  posts.forEach(p => {
    if (((p.likes || 0) + (p.comments || 0)) > ((topPost.likes || 0) + (topPost.comments || 0))) topPost = p;
  });

  const creatorStats: Record<string, { likes: number, views: number, count: number }> = {};
  posts.forEach(p => {
    if(!creatorStats[p.creator_name]) creatorStats[p.creator_name] = { likes: 0, views: 0, count: 0 };
    creatorStats[p.creator_name].likes += (p.likes || 0);
    creatorStats[p.creator_name].views += (p.views || 0);
    creatorStats[p.creator_name].count += 1;
  });

  let topCreator = null;
  let maxViews = -1;
  for (const [name, stats] of Object.entries(creatorStats)) {
    if (stats.views > maxViews) {
      maxViews = stats.views;
      topCreator = { name, ...stats };
    }
  }

  let avgEngagement = 0;
  if(totals.views > 0) avgEngagement = ((totals.likes + totals.comments) / totals.views) * 100;

  return NextResponse.json({
    success: true,
    data: {
      totalPosts: posts.length,
      totalLikes: totals.likes,
      totalComments: totals.comments,
      totalViews: totals.views,
      avgEngagement: parseFloat(avgEngagement.toFixed(2)),
      topPost,
      topCreator
    }
  });
}
