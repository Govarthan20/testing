
"use client";

import React, { useEffect, useState } from 'react';
import { Search, Loader2, Plus, MoreVertical, Mail, Activity } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import styles from './staff.module.css';

interface StaffMember {
    id: string;
    name: string;
    role: string;
    email: string;
    status: string;
    lastActive: string;
    avatar?: string;
}

export default function StaffPage() {
    const [staff, setStaff] = useState<StaffMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchStaff();
    }, []);

    const fetchStaff = async () => {
        try {
            const res = await fetch('/api/staff');
            const data = await res.json();
            if (Array.isArray(data)) {
                setStaff(data);
            }
        } catch (error) {
            console.error("Failed to load staff:", error);
        } finally {
            setLoading(false);
        }
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    };

    const getStatusClass = (status: string) => {
        switch (status.toLowerCase()) {
            case 'active': return styles.statusActive;
            case 'busy': return styles.statusBusy;
            default: return styles.statusOffline;
        }
    };

    const filteredStaff = staff.filter(member =>
        member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.role.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className={styles.container}>
            <Sidebar />

            <main className={styles.main}>
                <header className={styles.header}>
                    <div>
                        <h1 className={styles.title}>Staff Management</h1>
                        <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
                            Manage team members, roles, and permissions
                        </p>
                    </div>

                    <div className={styles.actions}>
                        <div className={styles.searchWrapper}>
                            <Search size={18} className={styles.searchIcon} />
                            <input
                                type="text"
                                placeholder="Search staff..."
                                className={styles.searchInput}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button className={styles.addBtn}>
                            <Plus size={18} />
                            <span>Add Staff</span>
                        </button>
                    </div>
                </header>

                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
                        <Loader2 className="animate-spin" size={40} color="var(--accent-cyan)" />
                    </div>
                ) : (
                    <div className={styles.grid}>
                        {filteredStaff.map((member) => (
                            <div key={member.id} className={styles.card}>
                                <div className={styles.cardHeader}>
                                    <div className={styles.userInfo}>
                                        <div className={styles.avatar}>
                                            {member.avatar ? (
                                                <img src={member.avatar} alt={member.name} style={{ width: '100%', height: '100%', borderRadius: '50%' }} />
                                            ) : (
                                                getInitials(member.name)
                                            )}
                                        </div>
                                        <div className={styles.details}>
                                            <h3 className={styles.name}>{member.name}</h3>
                                            <span className={styles.role}>{member.role}</span>
                                        </div>
                                    </div>
                                    <button className={styles.menuBtn}>
                                        <MoreVertical size={20} />
                                    </button>
                                </div>

                                <div className={styles.stats}>
                                    <div className={styles.stat}>
                                        <span className={styles.statLabel}>Status</span>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <div className={`${styles.statusIndicator} ${getStatusClass(member.status)}`} />
                                            <span className={styles.statValue}>{member.status}</span>
                                        </div>
                                    </div>
                                    <div className={styles.stat} style={{ alignItems: 'flex-end' }}>
                                        <span className={styles.statLabel}>Activity</span>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <Activity size={14} color="var(--text-secondary)" />
                                            <span className={styles.statValue}>{member.lastActive}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className={styles.cardFooter}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
                                        <Mail size={14} />
                                        <span className={styles.email}>{member.email}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
