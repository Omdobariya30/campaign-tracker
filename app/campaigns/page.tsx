'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, ArrowRight } from 'lucide-react';
import styles from './page.module.css';

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    const res = await fetch('/api/campaigns');
    const data = await res.json();
    if(data.success) setCampaigns(data.data);
  }

  const createCampaign = async (e: any) => {
    e.preventDefault();
    await fetch('/api/campaigns', {
      method: 'POST',
      body: JSON.stringify({ name, description: desc }),
      headers: { 'Content-Type': 'application/json' }
    });
    setName('');
    setDesc('');
    fetchCampaigns();
  }

  return (
    <div className={`animate-fade-in ${styles.container}`}>
      <div className={styles.headerRow}>
        <div className={`glass-panel ${styles.formPanel}`}>
          <h3 className={styles.sectionTitle}>Create New Campaign</h3>
          <form onSubmit={createCampaign} className={styles.form}>
            <input 
              required
              placeholder="Campaign Name (e.g. Parul University)" 
              value={name} onChange={e => setName(e.target.value)}
              className={styles.input}
            />
            <input 
              placeholder="Description (optional)" 
              value={desc} onChange={e => setDesc(e.target.value)}
              className={styles.input}
            />
            <button type="submit" className={styles.btn}>
              <Plus size={18} /> Create Campaign
            </button>
          </form>
        </div>
      </div>

      <h3 className={styles.sectionTitle} style={{marginTop: '2rem'}}>Active Campaigns</h3>
      <div className={styles.grid}>
        {campaigns.map((c: any) => (
          <Link href={`/campaigns/${c._id}`} key={c._id} className={`glass-panel ${styles.card}`}>
            <div>
              <h4 className={styles.cardTitle}>{c.name}</h4>
              <p className={styles.cardDesc}>{c.description || 'No description provided.'}</p>
            </div>
            <div className={styles.cardFooter}>
              <span className={styles.date}>{new Date(c.createdAt).toLocaleDateString()}</span>
              <ArrowRight size={18} className={styles.arrow} />
            </div>
          </Link>
        ))}
        {campaigns.length === 0 && <p className={styles.empty}>No campaigns found. Create one above.</p>}
      </div>
    </div>
  );
}
