"use client";
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, AlertTriangle, Info, RefreshCw } from 'lucide-react';
import styles from './AlertsPanel.module.css';

interface Alert {
    id: string;
    itemId?: string;
    type: 'critical' | 'warning' | 'info';
    message: string;
    timestamp: string;
}

interface AlertsPanelProps {
    onAlertClick?: (itemId: string) => void;
}

const AlertsPanel = ({ onAlertClick }: AlertsPanelProps) => {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [filter, setFilter] = useState<'all' | 'critical' | 'warning'>('all');
    const [loading, setLoading] = useState(true);

    const fetchAlerts = async () => {
        try {
            const res = await fetch('/api/alerts');
            const data = await res.json();
            if (Array.isArray(data)) {
                setAlerts(data);
            }
        } catch (error) {
            console.error("Failed to fetch alerts", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAlerts();
        const interval = setInterval(fetchAlerts, 30000);
        return () => clearInterval(interval);
    }, []);

    const filteredAlerts = filter === 'all'
        ? alerts
        : alerts.filter(a => a.type === filter);

    const getIcon = (type: string) => {
        switch (type) {
            case 'critical': return <AlertCircle size={18} />;
            case 'warning': return <AlertTriangle size={18} />;
            case 'info': return <Info size={18} />;
            default: return <Info size={18} />;
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h3>Live Alerts
                        {alerts.filter(a => a.type === 'critical').length > 0 && (
                            <span className={styles.count}>
                                {alerts.filter(a => a.type === 'critical').length}
                            </span>
                        )}
                    </h3>
                    <button onClick={fetchAlerts} className={styles.viewAll} style={{ padding: '4px' }}>
                        <RefreshCw size={14} className={loading ? "spin" : ""} />
                    </button>
                </div>
                <div className={styles.actions}>
                    <button
                        className={styles.filterBtn}
                        style={{ opacity: filter === 'all' ? 1 : 0.5 }}
                        onClick={() => setFilter('all')}
                    >All</button>
                    <button
                        className={styles.filterBtn}
                        style={{ color: 'var(--accent-red)', opacity: filter === 'critical' ? 1 : 0.5 }}
                        onClick={() => setFilter('critical')}
                    >Critical</button>
                </div>
            </div>
            <div className={styles.list}>
                {loading && alerts.length === 0 ? (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>Loading alerts...</div>
                ) : (
                    <AnimatePresence>
                        {filteredAlerts.length > 0 ? (
                            filteredAlerts.map((alert, index) => (
                                <motion.div
                                    key={alert.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ delay: index * 0.05 }}
                                    className={`${styles.alertItem} ${styles[alert.type]}`}
                                    onClick={() => alert.itemId && onAlertClick && onAlertClick(alert.itemId)}
                                    style={{ cursor: alert.itemId ? 'pointer' : 'default' }}
                                >
                                    <div className={styles.icon}>
                                        {getIcon(alert.type)}
                                    </div>
                                    <div className={styles.content}>
                                        <p className={styles.message}>{alert.message}</p>
                                        <span className={styles.time}>{alert.timestamp}</span>
                                    </div>
                                </motion.div>
                            ))
                        ) : (
                            <div style={{ padding: '10px', textAlign: 'center', color: '#666', fontSize: '0.8rem' }}>
                                No alerts found.
                            </div>
                        )}
                    </AnimatePresence>
                )}
            </div>
        </div>
    );
};

export default AlertsPanel;
