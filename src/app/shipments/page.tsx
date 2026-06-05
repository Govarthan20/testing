
"use client";

import React, { useEffect, useState } from 'react';
import { Search, Loader2, Plus, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import ShipmentModal from '@/components/ShipmentModal';
import styles from './shipments.module.css';
import { Movement } from '@/types';

export default function ShipmentsPage() {
    const [movements, setMovements] = useState<Movement[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filterType, setFilterType] = useState<'ALL' | 'IN' | 'OUT'>('ALL');

    useEffect(() => {
        fetchMovements();
    }, []);

    const fetchMovements = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/movements');
            const data = await res.json();
            if (Array.isArray(data)) {
                setMovements(data);
            }
        } catch (error) {
            console.error("Failed to load shipments:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleShipmentRecorded = (newShipment: Movement) => {
        // Refresh measurements to get the item name properly joined
        fetchMovements();
        setIsModalOpen(false);
    };

    const filteredMovements = movements.filter(m => {
        const matchesSearch =
            m.items?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            m.reason?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesFilter = filterType === 'ALL' || m.type === filterType;

        return matchesSearch && matchesFilter;
    });

    return (
        <div className={styles.container}>
            <Sidebar />

            <main className={styles.main}>
                <header className={styles.header}>
                    <div>
                        <h1 className={styles.title}>Shipments & Movements</h1>
                        <p className={styles.subtitle}>Track inbound and outbound stock movements</p>
                    </div>

                    <div className={styles.headerActions}>
                        <div className={styles.searchBar}>
                            <Search size={18} className="text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search item, reason..."
                                className={styles.searchInput}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <select
                            className={styles.selectInput}
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value as any)}
                        >
                            <option value="ALL">All Types</option>
                            <option value="IN">Inbound Only</option>
                            <option value="OUT">Outbound Only</option>
                        </select>

                        <button
                            className={styles.actionBtn}
                            onClick={() => setIsModalOpen(true)}
                            title="Record Shipment"
                            style={{
                                backgroundColor: 'var(--accent-blue, #3b82f6)',
                                color: 'white',
                                padding: '8px 16px',
                                borderRadius: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                height: '40px'
                            }}
                        >
                            <Plus size={18} />
                            <span>New Shipment</span>
                        </button>
                    </div>
                </header>

                <div className={styles.tableCard}>
                    {loading ? (
                        <div className={styles.loading}>
                            <Loader2 className="animate-spin" />
                            <span style={{ marginLeft: '10px' }}>Loading Movements...</span>
                        </div>
                    ) : (
                        <div className={styles.tableWrapper}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Type</th>
                                        <th>Item</th>
                                        <th>Quantity</th>
                                        <th>Reason / Notes</th>
                                        <th>User</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredMovements.length > 0 ? (
                                        filteredMovements.map((m) => (
                                            <tr key={m.id}>
                                                <td>{new Date(m.created_at).toLocaleString()}</td>
                                                <td>
                                                    <span className={`${styles.statusBadge} ${m.type === 'IN' ? styles.statusIn : styles.statusOut}`}>
                                                        {m.type === 'IN' ? <ArrowDownLeft size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} /> : <ArrowUpRight size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />}
                                                        {m.type === 'IN' ? 'Inbound' : 'Outbound'}
                                                    </span>
                                                </td>
                                                <td>{m.items?.name || 'Unknown Item'}</td>
                                                <td style={{ fontWeight: 'bold' }}>
                                                    {m.type === 'IN' ? '+' : '-'}{m.quantity}
                                                </td>
                                                <td style={{ color: 'var(--text-secondary)' }}>
                                                    {m.reason || '-'}
                                                </td>
                                                <td>{m.user_id || 'System'}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={6} style={{ textAlign: 'center', padding: '32px' }}>
                                                No movements found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>

            <ShipmentModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onShipmentRecorded={handleShipmentRecorded}
            />
        </div>
    );
}
