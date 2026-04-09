'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Sparkles, RefreshCw } from 'lucide-react';
import styles from './page.module.css';

export default function CampaignDetail() {
  const params = useParams();
  const [data, setData] = useState<any>(null);
  const [summary, setSummary] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);

  useEffect(() => {
    fetch(`/api/campaigns/${params.id}`)
      .then(r => r.json())
      .then(d => {
        if(d.success) setData(d.data);
      });
  }, [params.id]);

  const generateSummary = async () => {
    setLoadingAI(true);
    const res = await fetch(`/api/campaigns/${params.id}/ai-summary`, { method: 'POST' });
    const json = await res.json();
    if(json.success) {
      setSummary(json.data.summary);
    }
    setLoadingAI(false);
  }

  if(!data) return <div className={styles.loading}>Loading Data...</div>;

  const totalViews = data.posts.reduce((acc: number, p: any) => acc + p.views, 0);
  const totalEng = data.posts.reduce((acc: number, p: any) => acc + p.likes + p.comments, 0);

  return (
    <div className={`animate-fade-in ${styles.container}`}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>{data.name}</h2>
          <p className={styles.desc}>{data.description || 'No description'}</p>
        </div>
        <div className={styles.stats}>
          <div className={styles.statChip}>
            <span className={styles.label}>Posts</span>
            <span className={styles.val}>{data.posts.length}</span>
          </div>
          <div className={styles.statChip}>
            <span className={styles.label}>Total Views</span>
            <span className={styles.val}>{totalViews.toLocaleString()}</span>
          </div>
          <div className={styles.statChip}>
            <span className={styles.label}>Engagements</span>
            <span className={styles.val}>{totalEng.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className={`glass-panel ${styles.aiPanel}`}>
        <div className={styles.aiHeader}>
          <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
            <Sparkles className={styles.aiIcon} size={20} />
            <h3>AI Campaign Insights</h3>
          </div>
          <button onClick={generateSummary} disabled={loadingAI || data.posts.length === 0} className={styles.btn}>
            {loadingAI ? <RefreshCw className="animate-spin" size={16}/> : 'Generate Report'}
          </button>
        </div>
        
        {summary ? (
          <div className={styles.summaryBox}>
            <p className={styles.summaryText}>{summary}</p>
          </div>
        ) : (
          <p className={styles.emptyAi}>Generate an AI report to view insights.</p>
        )}
      </div>

      <h3 className={styles.sectionTitle}>Tracked Posts ({data.posts.length})</h3>
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Creator</th>
              <th>Platform</th>
              <th>Views</th>
              <th>Likes</th>
              <th>Comments</th>
              <th>Eng. Rate</th>
              <th>Link</th>
            </tr>
          </thead>
          <tbody>
            {data.posts.map((p: any) => (
              <tr key={p._id}>
                <td><span className={styles.creatorBadge}>@{p.creator_name}</span></td>
                <td>{p.platform}</td>
                <td>{p.views.toLocaleString()}</td>
                <td>{p.likes.toLocaleString()}</td>
                <td>{p.comments.toLocaleString()}</td>
                <td><span className={styles.rate}>{p.engagement_rate}%</span></td>
                <td><a href={p.post_link} target="_blank" rel="noreferrer" className={styles.link}>View</a></td>
              </tr>
            ))}
          </tbody>
        </table>
        {data.posts.length === 0 && <p className={styles.emptyTable}>No posts tracked yet.</p>}
      </div>
    </div>
  );
}
