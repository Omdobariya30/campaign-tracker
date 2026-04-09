import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    const { data: posts, error } = await supabase.from('posts').select('*');
    if (error) throw error;
    if (!posts) return NextResponse.json({ success: true, message: 'No posts to refresh.' });

    let updatedCount = 0;

    for (const post of posts) {
      const newLikes = (post.likes || 0) + Math.floor(Math.random() * 50);
      const newComments = (post.comments || 0) + Math.floor(Math.random() * 5);
      const newViews = (post.views || 0) + Math.floor(Math.random() * 100);
      let newEngRate = 0;
      if (newViews > 0) newEngRate = ((newLikes + newComments) / newViews) * 100;

      await supabase.from('posts').update({
        likes: newLikes,
        comments: newComments,
        views: newViews,
        engagement_rate: parseFloat(newEngRate.toFixed(2)),
        last_updated: new Date().toISOString()
      }).eq('id', post.id);
      
      updatedCount++;
    }

    return NextResponse.json({ success: true, message: `Successfully refreshed ${updatedCount} posts.` });
  } catch(error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
