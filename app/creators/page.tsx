'use client';
import { useEffect, useState } from 'react';
import { Trophy, TrendingUp, Trash2 } from 'lucide-react';
import styles from './page.module.css';

export default function Creators() {
  const [creators, setCreators] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState<{isOpen: boolean, creatorName: string | null, isLoading: boolean}>({
    isOpen: false, creatorName: null, isLoading: false
  });

  useEffect(() => {
    fetch('/api/dashboard')
      .then(r => r.json())
      .then(d => {
        // Dashboard API doesn't expose all creators, let's just fetch all posts and aggr on frontend for now
        fetch('/api/campaigns')
          .then(res => res.json())
          .then(async cData => {
            if(!cData.success) return;
            const allPostsRes = await Promise.all(cData.data.map((c: any) => fetch(`/api/campaigns/${c.id}`).then(r => r.json())));
            const allPosts = allPostsRes.flatMap(r => r.success ? r.data.posts : []);
            
            const stats: Record<string, { views: number, likes: number, comments: number, posts: number }> = {};
            allPosts.forEach(p => {
              if(!stats[p.creator_name]) stats[p.creator_name] = { views: 0, likes: 0, comments: 0, posts: 0 };
              stats[p.creator_name].views += p.views;
              stats[p.creator_name].likes += p.likes;
              stats[p.creator_name].comments += p.comments;
              stats[p.creator_name].posts += 1;
            });
            
            const sorted = Object.entries(stats)
              .map(([name, s]) => ({ name, ...s }))
              .sort((a, b) => b.views - a.views);
            setCreators(sorted);
            setLoading(false);
          });
      });
  }, []);

  const handleDeleteCreatorClick = (creatorName: string) => {
    setDeleteModal({ isOpen: true, creatorName, isLoading: false });
  };

  const executeDeleteCreator = async () => {
    if (!deleteModal.creatorName) return;
    setDeleteModal(prev => ({ ...prev, isLoading: true }));
    const creatorName = deleteModal.creatorName;
    try {
      const res = await fetch(`/api/creators/remove`, { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creator_name: creatorName })
      });
      
      let data;
      try {
        data = await res.json();
      } catch(e) {
        throw new Error(`Server returned a non-JSON response. Ensure your dev server is fully running. Status: ${res.status}`);
      }

      if (data.success) {
        setCreators(prev => prev.filter(c => c.name !== creatorName));
        setDeleteModal({ isOpen: false, creatorName: null, isLoading: false });
      } else {
        alert(`Failed to remove creator: ${data.error}`);
        setDeleteModal(prev => ({ ...prev, isLoading: false }));
      }
    } catch (err: any) {
      console.error(err);
      alert(`System Error removing creator: ${err.message}`);
      setDeleteModal(prev => ({ ...prev, isLoading: false }));
    }
  };

  if(loading) return <div className={styles.loading}>Loading Creators...</div>;

  return (
    <div className={`animate-fade-in ${styles.container}`}>
      <div className={styles.header}>
        <Trophy size={32} className={styles.icon} />
        <h2 className={styles.title}>Creator Leaderboard</h2>
        <p className={styles.subtitle}>Top performing influencers across all active campaigns.</p>
      </div>

      <div className={styles.grid}>
        {creators.map((c, i) => (
          <div key={c.name} className={`glass-panel ${styles.card}`}>
            <div className={styles.rank}>#{i + 1}</div>
            <button className={styles.deleteBtn} onClick={() => handleDeleteCreatorClick(c.name)} title="Remove Creator" >
              <Trash2 size={16} />
            </button>
            <div className={styles.avatar}>{c.name[0]}</div>
            <h3 className={styles.name}>@{c.name}</h3>
            
            <div className={styles.statsGrid}>
              <div className={styles.statBox}>
                <span className={styles.statLabel}>Total Reach</span>
                <span className={styles.statVal}>{c.views.toLocaleString()}</span>
              </div>
              <div className={styles.statBox}>
                <span className={styles.statLabel}>Engagement</span>
                <span className={styles.statVal}>{(c.likes + c.comments).toLocaleString()}</span>
              </div>
            </div>
            
            <div className={styles.footerInfo}>
              <TrendingUp size={16} className={styles.trend} /> Tracked {c.posts} Posts
            </div>
          </div>
        ))}
        {creators.length === 0 && <p className={styles.empty}>No creators found.</p>}
      </div>

      {deleteModal.isOpen && (
        <div className={styles.modalOverlay}>
          <div className={`glass-panel animate-fade-in ${styles.modalPanel}`}>
            <h3 className={styles.modalTitle}>Remove Creator?</h3>
            <p className={styles.modalText}>
              Are you sure you want to permanently delete <strong>@{deleteModal.creatorName}</strong> 
              and all of their tracked posts from the system?
            </p>
            <div className={styles.modalActions}>
              <button 
                className={styles.cancelBtn} 
                onClick={() => setDeleteModal({ isOpen: false, creatorName: null, isLoading: false })}
                disabled={deleteModal.isLoading}
              >
                Cancel
              </button>
              <button 
                className={styles.confirmDeleteBtn} 
                onClick={executeDeleteCreator}
                disabled={deleteModal.isLoading}
              >
                {deleteModal.isLoading ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
