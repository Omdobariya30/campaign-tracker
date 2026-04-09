'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Megaphone, PlusCircle, Users, BarChart } from 'lucide-react';
import styles from './Sidebar.module.css';

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Campaigns', href: '/campaigns', icon: Megaphone },
    { name: 'Track Post', href: '/posts/add', icon: PlusCircle },
    { name: 'Creators', href: '/creators', icon: Users },
  ];

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <div className={styles.logoIcon}>
           <BarChart size={24} />
        </div>
        <span className={styles.logoText}>Campaign Tracker</span>
      </div>
      
      <nav className={styles.nav}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={`${styles.navItem} ${isActive ? styles.active : ''}`}
            >
              <Icon size={20} className={styles.icon} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
      
      <div className={styles.bottomSection}>
         <div className={styles.userProfile}>
            <div className={styles.avatar}>OM</div>
            <div className={styles.userInfo}>
               <span className={styles.userName}>O.M.</span>
               <span className={styles.userRole}>Admin</span>
            </div>
         </div>
      </div>
    </aside>
  );
}
