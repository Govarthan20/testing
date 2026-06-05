
"use client";

import React, { useState, useEffect } from 'react';
import { X, Loader2, Save } from 'lucide-react';
import { InventoryItem } from '@/types';
import styles from './ItemModal.module.css';

interface ItemModalProps {
    isOpen: boolean;
    onClose: () => void;
    onItemSaved: (item: InventoryItem, isEdit: boolean) => void;
    item?: InventoryItem | null;
}

export default function ItemModal({ isOpen, onClose, onItemSaved, item }: ItemModalProps) {
    const [formData, setFormData] = useState({
        name: '',
        sku: '',
        category: '',
        quantity: 0
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (item) {
            setFormData({
                name: item.name,
                sku: item.sku,
                category: item.category,
                quantity: item.quantity
            });
        } else {
            setFormData({ name: '', sku: '', category: '', quantity: 0 });
        }
        setError('');
    }, [item, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const url = '/api/items';
            const method = item ? 'PUT' : 'POST';
            const body = item ? { ...formData, id: item.id } : formData;

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(body),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to save item');
            }

            onItemSaved(data, !!item);
            onClose();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'quantity' ? parseInt(value) || 0 : value
        }));
    };

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
                <div className={styles.header}>
                    <h2 className={styles.title}>{item ? 'Edit Item' : 'Add New Item'}</h2>
                    <button className={styles.closeButton} onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    {error && (
                        <div style={{ color: 'var(--accent-red)', fontSize: '0.875rem', padding: '8px', background: 'rgba(255,50,50,0.1)', borderRadius: '4px' }}>
                            {error}
                        </div>
                    )}

                    <div className={styles.formGroup}>
                        <label className={styles.label} htmlFor="name">Item Name</label>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            required
                            className={styles.input}
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="e.g. Wireless Mouse"
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label} htmlFor="sku">SKU</label>
                        <input
                            id="sku"
                            name="sku"
                            type="text"
                            required
                            className={styles.input}
                            value={formData.sku}
                            onChange={handleChange}
                            placeholder="e.g. WM-001"
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label} htmlFor="category">Category</label>
                        <input
                            id="category"
                            name="category"
                            type="text"
                            required
                            className={styles.input}
                            value={formData.category}
                            onChange={handleChange}
                            placeholder="e.g. Electronics"
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label} htmlFor="quantity">Quantity</label>
                        <input
                            id="quantity"
                            name="quantity"
                            type="number"
                            min="0"
                            required
                            className={styles.input}
                            value={formData.quantity}
                            onChange={handleChange}
                        />
                    </div>

                    <div className={styles.footer}>
                        <button type="button" className={styles.cancelButton} onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className={styles.submitButton} disabled={loading}>
                            {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                            {loading ? 'Saving...' : (item ? 'Save Changes' : 'Add Item')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
