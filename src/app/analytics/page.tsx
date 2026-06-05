"use client";

import React, { useEffect, useState } from 'react';
import { DollarSign, RefreshCw, Clock, Loader2 } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import KPICard from '@/components/KPICard';
import InventoryChart from '@/components/InventoryChart';
import CapacityGauge from '@/components/CapacityGauge';
import styles from './analytics.module.css';
import { AnalyticsData } from '@/types';

export default function AnalyticsPage() {
    const [metrics, setMetrics] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const res = await fetch('/api/analytics');
                const data = await res.json();
                if (!data.error) {
                    setMetrics(data);
                }
            } catch (error) {
                console.error("Failed to load analytics:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchAnalytics();
    }, []);

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0,
        }).format(value);
    };

    return (
        <div className={styles.container}>
            <Sidebar />

            <main className={styles.main}>
                <header className={styles.header}>
                    <div>
                        <h1 className={styles.title}>Analytics & Reports</h1>
                        <p className={styles.subtitle}>Deep dive into warehouse performance metrics</p>
                    </div>
                </header>

                {loading ? (
                    <div className={styles.loading}>
                        <Loader2 className="animate-spin" />
                        <span style={{ marginLeft: '10px' }}>Loading Data...</span>
                    </div>
                ) : (
                    <>
                        {/* KPI Section */}
                        <div className={styles.kpiGrid}>
                            <KPICard
                                title="Total Inventory Value"
                                value={metrics ? formatCurrency(metrics.inventoryValue) : "$0"}
                                trend={12.5}
                                icon={DollarSign}
                                color="#00f3ff"
                            />
                            <KPICard
                                title="Stock Rotation Rate"
                                value={metrics ? `${metrics.stockRotation}x` : "0x"}
                                trend={-2.4}
                                icon={RefreshCw}
                                color="#bc13fe"
                                subtitle="Turns per year"
                            />
                            <KPICard
                                title="Days of Supply"
                                value={metrics ? `${metrics.daysOfSupply}d` : "0d"}
                                trend={5.1}
                                icon={Clock}
                                color="#00ff9d"
                                subtitle="Avg. based on run rate"
                            />
                        </div>

                        {/* Charts Grid */}
                        <div className={styles.chartsGrid}>
                            <div className={styles.card}>
                                <div style={{ height: '400px' }}>
                                    <InventoryChart data={metrics?.categoryBreakdown} />
                                </div>
                            </div>
                            <div className={styles.card}>
                                <CapacityGauge value={metrics ? Math.round(metrics.capacityUtilization) : 0} />
                            </div>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}
