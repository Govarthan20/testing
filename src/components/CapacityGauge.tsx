"use client";
import React from 'react';
import { motion } from 'framer-motion';
import styles from './CapacityGauge.module.css';

interface CapacityGaugeProps {
    value: number; // 0 to 100
    color?: string;
}

const CapacityGauge = ({ value, color = 'var(--accent-purple)' }: CapacityGaugeProps) => {
    // Determine color based on value (red if > 90)
    const activeColor = value > 90 ? 'var(--accent-red)' : color;

    // SVG Path for semi-circle: 
    // M (Move to start) cx-r, cy 
    // A (Arc) r r 0 0 1 cx+r, cy
    // Center (100, 100), Radius 80
    // Start (20, 100) -> End (180, 100)
    // Actually full semi-circle is 180 degrees.

    // We'll use a dasharray trick.
    // Circumference of semi-circle = pi * r = 3.14 * 80 ≈ 251.

    return (
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h3 style={{ alignSelf: 'flex-start', marginBottom: '16px', color: 'var(--text-primary)', fontWeight: 600 }}>Warehouse Capacity</h3>

            <div style={{ position: 'relative', width: '200px', height: '100px' }}>
                <svg width="200" height="120" viewBox="0 0 200 120" style={{ overflow: 'visible' }}>
                    <defs>
                        <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="var(--accent-cyan)" />
                            <stop offset="100%" stopColor={activeColor} />
                        </linearGradient>
                    </defs>
                    {/* Background Track */}
                    <path
                        d="M 20 100 A 80 80 0 0 1 180 100"
                        fill="none"
                        stroke="rgba(255, 255, 255, 0.1)"
                        strokeWidth="12"
                        strokeLinecap="round"
                    />

                    {/* Active Track */}
                    <motion.path
                        d="M 20 100 A 80 80 0 0 1 180 100"
                        fill="none"
                        stroke="url(#gaugeGradient)"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeDasharray="251"
                        strokeDashoffset={251}
                        initial={{ strokeDashoffset: 251 }}
                        animate={{ strokeDashoffset: 251 - (251 * value) / 100 }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                    />
                </svg>

                <div className={styles.label}>
                    <motion.div
                        className={styles.value}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        {value}%
                    </motion.div>
                    <div className={styles.subLabel}>Utilization</div>
                </div>
            </div>

            <div className={styles.details}>
                <div className={styles.detailItem}>
                    <span className={styles.detailValue}>24,500</span>
                    <span className={styles.detailLabel}>Total Items</span>
                </div>
                <div className={styles.detailItem}>
                    <span className={styles.detailValue}>850</span>
                    <span className={styles.detailLabel}>Pallets</span>
                </div>
            </div>
        </div>
    );
};

export default CapacityGauge;
