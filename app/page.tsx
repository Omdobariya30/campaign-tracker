'use client';
import { useEffect, useState } from 'react';
import { BarChart3, Heart, MessageCircle, Eye, ArrowUp, Activity } from 'lucide-react';
import styles from './page.module.css';

export default function Dashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard')
      .then(res => res.json())
      .then(res => {
        setData(res.data);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className={styles.loading}>Loading Dashboard...</div>;
  }

  const statCards = [
    { title: 'Total Posts Tracked', value: data?.totalPosts || 0, icon: BarChart3, color: 'var(--primary)' },
    { title: 'Total Engagement', value: ((data?.totalLikes || 0) + (data?.totalComments || 0)).toLocaleString(), icon: Activity, color: 'var(--accent)' },
    { title: 'Total Views', value: (data?.totalViews || 0).toLocaleString(), icon: Eye, color: 'var(--secondary)' },
    { title: 'Avg. Engagement Rate', value: `${data?.avgEngagement || 0}%`, icon: ArrowUp, color: 'var(--primary-hover)' },
  ];

  return (
    <div className={`animate-fade-in ${styles.container}`}>
      <div className={styles.grid}>
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className={`glass-panel ${styles.statCard}`}>
              <div className={styles.statInfo}>
                <p className={styles.statTitle}>{stat.title}</p>
                <h3 className={styles.statValue}>{stat.value}</h3>
              </div>
              <div className={styles.statIcon} style={{ background: `${stat.color}20`, color: stat.color }}>
                <Icon size={24} />
              </div>
            </div>
          );
        })}
      </div>

      <div className={styles.splitGrid}>
        <div className={`glass-panel ${styles.panel}`}>
          <h3 className={styles.panelTitle}>Top Performing Post</h3>
          {data?.topPost ? (
            <div className={styles.topPostCard}>
              <div className={styles.postMetrics}>
                <div className={styles.metric}><Heart size={16} /> <span>{data.topPost.likes.toLocaleString()}</span></div>
                <div className={styles.metric}><MessageCircle size={16} /> <span>{data.topPost.comments.toLocaleString()}</span></div>
                <div className={styles.metric}><Eye size={16} /> <span>{data.topPost.views.toLocaleString()}</span></div>
              </div>
              <p className={styles.postCaption}>"{data.topPost.caption}"</p>
              <div className={styles.postCreator}>— By @{data.topPost.creator_name}</div>
              <a href={data.topPost.post_link} target="_blank" rel="noreferrer" className={styles.btn}>View on Instagram</a>
            </div>
          ) : (
            <p className={styles.empty}>No posts tracked yet.</p>
          )}
        </div>

        <div className={`glass-panel ${styles.panel}`}>
          <h3 className={styles.panelTitle}>Top Creator</h3>
          {data?.topCreator ? (
            <div className={styles.creatorCard}>
              <div className={styles.creatorAvatar}>{data.topCreator.name[0]}</div>
              <div className={styles.creatorInfo}>
                <h4 className={styles.creatorName}>@{data.topCreator.name}</h4>
                <p className={styles.creatorStats}>{data.topCreator.views.toLocaleString()} total views across {data.topCreator.count} posts</p>
              </div>
              <div className={styles.badge}>#1 Reach</div>
            </div>
          ) : (
            <p className={styles.empty}>No creators tracked yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
