'use client';
import { useState, useEffect } from 'react';
import { PlayCircle, Target, Sparkles, Box } from 'lucide-react';
import styles from './page.module.css';

export default function TrackPost() {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState('');
  const [postLink, setPostLink] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/campaigns').then(r => r.json()).then(data => {
      if(data.success) {
        setCampaigns(data.data);
        if(data.data.length > 0) setSelectedCampaign(data.data[0]._id);
      }
    });
  }, []);

  const handleTrack = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError('');

    try {
      const res = await fetch('/api/posts/track', {
        method: 'POST',
        body: JSON.stringify({ post_link: postLink, campaign_id: selectedCampaign }),
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if(data.success) {
        setSuccess(true);
        setPostLink('');
      } else {
        setError(data.error);
      }
    } catch(err: any) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className={`animate-fade-in ${styles.container}`}>
      <div className={`glass-panel ${styles.panel}`}>
        <div className={styles.iconWrapper}>
          <Target size={32} />
        </div>
        <h2 className={styles.title}>Track New Post</h2>
        <p className={styles.subtitle}>Paste an Instagram Reel or Post link below to automatically fetch engagement metrics.</p>

        <form onSubmit={handleTrack} className={styles.form}>
          <div className={styles.formGroup}>
            <label>Select Campaign</label>
            <select 
              value={selectedCampaign} 
              onChange={e => setSelectedCampaign(e.target.value)}
              className={styles.input}
              required
            >
              {campaigns.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>Instagram Post URL</label>
            <input 
              type="url"
              placeholder="https://www.instagram.com/p/..."
              value={postLink}
              onChange={e => setPostLink(e.target.value)}
              className={styles.input}
              required
            />
          </div>

          <button type="submit" className={styles.btn} disabled={loading || campaigns.length === 0}>
            {loading ? <span className={styles.spinner}></span> : <PlayCircle size={20} />}
            {loading ? 'Analyzing Post Data...' : 'Track Engagement'}
          </button>
        </form>

        {success && (
          <div className={styles.success}>
            <Sparkles size={18} /> Successfully tracked and added to the database.
          </div>
        )}
        {error && (
          <div className={styles.error}>
            {error}
          </div>
        )}
        
        {campaigns.length === 0 && (
          <div className={styles.warning}>
            Please create a campaign first before tracking posts.
          </div>
        )}
      </div>
    </div>
  );
}
