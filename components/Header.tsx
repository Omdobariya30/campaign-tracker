'use client';
import { usePathname } from 'next/navigation';
import { Bell, Search } from 'lucide-react';
import styles from './Header.module.css';

export default function Header() {
  const pathname = usePathname();
  
  let pageTitle = 'Dashboard';
  if (pathname.includes('/campaigns')) pageTitle = 'Campaigns';
  if (pathname.includes('/posts/add')) pageTitle = 'Track Post';
  if (pathname.includes('/creators')) pageTitle = 'Creators';

  return (
    <header className={styles.header}>
      <div className={styles.titleContainer}>
        <h2 className={styles.title}>{pageTitle}</h2>
      </div>
      
      <div className={styles.actions}>
        <div className={styles.search}>
          <Search size={18} className={styles.searchIcon} />
          <input type="text" placeholder="Search campaigns..." className={styles.searchInput} />
        </div>
        <button className={styles.iconBtn}>
          <Bell size={20} />
        </button>
      </div>
    </header>
  );
}
