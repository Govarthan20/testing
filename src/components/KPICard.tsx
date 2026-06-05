import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import styles from './KPICard.module.css';

interface KPICardProps {
    title: string;
    value: string;
    trend?: number;
    icon?: LucideIcon;
    color?: string;
    subtitle?: string;
}

export default function KPICard({ title, value, trend, icon: Icon, color = 'var(--accent-cyan)', subtitle }: KPICardProps) {
    const isPositive = trend && trend > 0;

    return (
        <motion.div
            className={styles.card}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 20 }}
            style={{ borderColor: `color-mix(in srgb, ${color} 20%, transparent)` }}
        >
            <div className={styles.header}>
                <span className={styles.title}>{title}</span>
                {Icon && <div className={styles.iconWrapper} style={{ backgroundColor: `color-mix(in srgb, ${color} 15%, transparent)`, color: color }}><Icon size={18} /></div>}
            </div>
            <div className={styles.valueWrapper}>
                <span className={styles.value} style={{ textShadow: `0 0 20px ${color}40` }}>{value}</span>
                {trend !== undefined && (
                    <span className={`${styles.trend} ${isPositive ? styles.positive : styles.negative}`}>
                        {isPositive ? '↑' : '↓'} {Math.abs(trend)}%
                    </span>
                )}
            </div>
            {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
            <div className={styles.glow} style={{ background: `radial-gradient(circle at 50% 100%, ${color}20, transparent 70%)` }} />
        </motion.div>
    );
}
