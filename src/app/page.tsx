
"use client";
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, RefreshCw, Clock, Search, Bell, Loader2 } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import Warehouse3D from '@/components/Warehouse3D';
import KPICard from '@/components/KPICard';
import CapacityGauge from '@/components/CapacityGauge';
import InventoryChart from '@/components/InventoryChart';
import AlertsPanel from '@/components/AlertsPanel';
import styles from './page.module.css';

import { AnalyticsData } from '@/types';

export default function Dashboard() {
  const [metrics, setMetrics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [focusedItemId, setFocusedItemId] = useState<string | null>(null);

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
        {/* Top Header */}
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>Warehouse Overview</h1>
            <p className={styles.subtitle}>Real-time inventory monitoring • Zone A-C</p>
          </div>

          <div className={styles.headerActions}>
            <div className={styles.searchBar}>
              <Search size={18} className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search SKU..."
                className={styles.searchInput}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button className={styles.iconBtn}>
              <Bell size={20} />
              <span className={styles.badge}>3</span>
            </button>
          </div>
        </header>

        {/* KPI Section */}
        <div className={styles.kpiGrid}>
          <KPICard
            title="Total Inventory Value"
            value={metrics ? formatCurrency(metrics.inventoryValue) : "Loading..."} // Should handle null gracefully
            trend={12.5}
            icon={DollarSign}
            color="#00f3ff"
          />
          <KPICard
            title="Stock Rotation Rate"
            value={metrics ? `${metrics.stockRotation}x` : "Loading..."}
            trend={-2.4}
            icon={RefreshCw}
            color="#bc13fe"
            subtitle="Turns per year"
          />
          <KPICard
            title="Days of Supply"
            value={metrics ? `${metrics.daysOfSupply}d` : "Loading..."}
            trend={5.1}
            icon={Clock}
            color="#00ff9d"
            subtitle="Avg. based on run rate"
          />
        </div>

        {/* Main Content Grid */}
        <div className={styles.contentGrid}>
          {/* 3D Visualization - Large */}
          <div className={`${styles.card} ${styles.threeDContainer}`}>
            <Warehouse3D
              searchTerm={searchTerm}
              focusedItemId={focusedItemId}
              onClearFocus={() => setFocusedItemId(null)}
            />
          </div>

          {/* Right Column */}
          <div className={styles.rightColumn}>
            {/* Capacity Gauge */}
            <div className={styles.card}>
              <CapacityGauge value={metrics ? Math.round(metrics.capacityUtilization) : 0} />
            </div>

            {/* Alerts */}
            <div className={`${styles.card} ${styles.alertsContainer}`}>
              <AlertsPanel onAlertClick={(id) => setFocusedItemId(id)} />
            </div>
          </div>
        </div>

        {/* Bottom Charts */}
        <div className={styles.bottomSection}>
          <div className={`${styles.card} ${styles.chartContainer}`}>
            <InventoryChart data={metrics?.categoryBreakdown} />
          </div>
        </div>
      </main>
    </div>
  );
}
