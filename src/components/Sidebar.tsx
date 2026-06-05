"use client";
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Box,
    BarChart2,
    Settings,
    Bell,
    LogOut,
    Truck,
    Users
} from 'lucide-react';
import styles from './Sidebar.module.css';

import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

const Sidebar = () => {
    const pathname = usePathname();
    const router = useRouter();
    const [userEmail, setUserEmail] = React.useState<string | null>(null);

    React.useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user && user.email) {
                setUserEmail(user.email);
            }
        };
        getUser();
    }, []);

    const isActive = (path: string) => pathname === path;

    const handleLogout = async () => {
        try {
            await supabase.auth.signOut();
            router.push('/login');
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const getInitials = (email: string | null) => {
        if (!email) return 'G';
        return email.substring(0, 2).toUpperCase();
    };

    return (
        <aside className={styles.sidebar}>
            <div className={styles.logo}>
                <div className={styles.logoIcon}>W</div>
                <h1 className={styles.logoText}>Digisailor-<span className={styles.highlight}>WMS</span></h1>
            </div>

            <nav className={styles.nav}>
                <div className={styles.sectionLabel}>Overview</div>
                <Link href="/" className={`${styles.navItem} ${isActive('/') ? styles.active : ''}`}>
                    <LayoutDashboard size={20} /> Dashboard
                </Link>
                <Link href="/inventory" className={`${styles.navItem} ${isActive('/inventory') ? styles.active : ''}`}>
                    <Box size={20} /> Inventory
                </Link>
                <Link href="/analytics" className={`${styles.navItem} ${isActive('/analytics') ? styles.active : ''}`}>
                    <BarChart2 size={20} /> Analytics
                </Link>

                <div className={styles.sectionLabel}>Operations</div>
                <Link href="/shipments" className={`${styles.navItem} ${isActive('/shipments') ? styles.active : ''}`}>
                    <Truck size={20} /> Shipments
                </Link>
                <Link href="/staff" className={`${styles.navItem} ${isActive('/staff') ? styles.active : ''}`}>
                    <Users size={20} /> Staff
                </Link>

                <div className={styles.spacer} />

                <Link href="/settings" className={`${styles.navItem} ${isActive('/settings') ? styles.active : ''}`}>
                    <Settings size={20} /> Settings
                </Link>
                <Link href="#" className={styles.navItem}>
                    <Bell size={20} /> Notifications <span className={styles.badge}>3</span>
                </Link>
            </nav>

            <div className={styles.userProfile}>
                <div className={styles.avatar}>{getInitials(userEmail)}</div>
                <div className={styles.userInfo}>
                    <span className={styles.userName}>{userEmail || 'Guest User'}</span>
                    <span className={styles.userRole}>Warehouse Manager</span>
                </div>
                <button className={styles.logoutBtn} onClick={handleLogout}><LogOut size={16} /></button>
            </div>
        </aside>
    );
};

export default Sidebar;
