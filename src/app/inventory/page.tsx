"use client";

import React, { useEffect, useState } from 'react';
import { Search, Loader2, Edit2, Trash2, Plus } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import ItemModal from '@/components/ItemModal';
import styles from './inventory.module.css';
import { InventoryItem } from '@/types';

export default function InventoryPage() {
    const [items, setItems] = useState<InventoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        try {
            const res = await fetch('/api/items');
            const data = await res.json();
            if (Array.isArray(data)) {
                setItems(data);
            }
        } catch (error) {
            console.error("Failed to load inventory:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this item?')) return;
        try {
            const res = await fetch(`/api/items?id=${id}`, { method: 'DELETE' });
            if (res.ok) {
                setItems(prev => prev.filter(item => item.id !== id));
            }
        } catch (error) {
            console.error("Failed to delete item:", error);
        }
    };

    const handleItemSaved = (savedItem: InventoryItem, isEdit: boolean) => {
        if (isEdit) {
            setItems(prev => prev.map(item => item.id === savedItem.id ? savedItem : item));
        } else {
            setItems(prev => [savedItem, ...prev]);
        }
        setIsModalOpen(false);
        setEditingItem(null);
    };

    const handleEdit = (item: InventoryItem) => {
        setEditingItem(item);
        setIsModalOpen(true);
    };

    const handleAddNew = () => {
        setEditingItem(null);
        setIsModalOpen(true);
    };

    const filteredItems = items.filter(item => {
        const term = searchTerm.toLowerCase();
        return (
            item.name.toLowerCase().includes(term) ||
            item.sku.toLowerCase().includes(term) ||
            item.category.toLowerCase().includes(term)
        );
    });

    return (
        <div className={styles.container}>
            <Sidebar />

            <main className={styles.main}>
                <header className={styles.header}>
                    <div>
                        <h1 className={styles.title}>Inventory Management</h1>
                        <p className={styles.subtitle}>Manage stock limits, view details, and audit assets</p>
                    </div>

                    <div className={styles.headerActions}>
                        <div className={styles.searchBar}>
                            <Search size={18} className={styles.searchIcon} />
                            <input
                                type="text"
                                placeholder="Search SKU, name..."
                                className={styles.searchInput}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button
                            className={styles.actionBtn}
                            onClick={handleAddNew}
                            title="Add New Item"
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
                            <span>Add Item</span>
                        </button>
                    </div>
                </header>

                <div className={styles.tableCard}>
                    {loading ? (
                        <div className={styles.loading}>
                            <Loader2 className="animate-spin" />
                            <span style={{ marginLeft: '10px' }}>Loading Inventory...</span>
                        </div>
                    ) : (
                        <div className={styles.tableWrapper}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>SKU</th>
                                        <th>Name</th>
                                        <th>Category</th>
                                        <th>Quantity</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredItems.length > 0 ? (
                                        filteredItems.map((item) => (
                                            <tr key={item.id}>
                                                <td>{item.sku}</td>
                                                <td>{item.name}</td>
                                                <td>{item.category}</td>
                                                <td>{item.quantity}</td>
                                                <td>
                                                    <span className={`${styles.statusBadge} ${item.quantity < 20 ? styles.statusLow : styles.statusOk}`}>
                                                        {item.quantity < 20 ? 'Low Stock' : 'In Stock'}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', gap: '8px' }}>
                                                        <button className={styles.actionBtn} onClick={() => handleEdit(item)}>
                                                            <Edit2 size={16} />
                                                        </button>
                                                        <button className={styles.actionBtn} onClick={() => handleDelete(item.id)}>
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={6} style={{ textAlign: 'center', padding: '32px' }}>
                                                No items found matching "{searchTerm}"
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>

            <ItemModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onItemSaved={handleItemSaved}
                item={editingItem}
            />
        </div>
    );
}
