
"use client";

import React, { useState, useEffect } from 'react';
import { X, Loader2, Save } from 'lucide-react';
import { InventoryItem, Movement } from '@/types';
import styles from './ShipmentModal.module.css';

interface ShipmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onShipmentRecorded: (shipment: Movement) => void;
}

export default function ShipmentModal({ isOpen, onClose, onShipmentRecorded }: ShipmentModalProps) {
    const [items, setItems] = useState<InventoryItem[]>([]);
    const [loadingItems, setLoadingItems] = useState(false);

    const [formData, setFormData] = useState({
        item_id: '',
        type: 'IN',
        quantity: 1,
        reason: '',
        user_id: 'user-id-placeholder'
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen) {
            fetchItems();
            // Reset form
            setFormData({
                item_id: '',
                type: 'IN',
                quantity: 1,
                reason: '',
                user_id: 'user-id-placeholder'
            });
            setError('');
        }
    }, [isOpen]);

    const fetchItems = async () => {
        setLoadingItems(true);
        try {
            const res = await fetch('/api/items');
            if (res.ok) {
                const data = await res.json();
                setItems(data);
                if (data.length > 0) {
                    setFormData(prev => ({ ...prev, item_id: data[0].id }));
                }
            }
        } catch (err) {
            console.error("Failed to fetch items", err);
        } finally {
            setLoadingItems(false);
        }
    };

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!formData.item_id) {
            setError("Please select an item.");
            setLoading(false);
            return;
        }

        try {
            const res = await fetch('/api/movements', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to record shipment');
            }

            onShipmentRecorded(data);
            onClose();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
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
                    <h2 className={styles.title}>Record New Shipment</h2>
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
                        <label className={styles.label} htmlFor="item_id">Item</label>
                        {loadingItems ? (
                            <div className={styles.input} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Loader2 size={14} className="animate-spin" /> Loading items...
                            </div>
                        ) : (
                            <select
                                id="item_id"
                                name="item_id"
                                className={styles.select}
                                value={formData.item_id}
                                onChange={handleChange}
                                required
                            >
                                <option value="" disabled>Select an item</option>
                                {items.map(item => (
                                    <option key={item.id} value={item.id}>
                                        {item.name} (SKU: {item.sku}) - Stock: {item.quantity}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label} htmlFor="type">Transaction Type</label>
                        <select
                            id="type"
                            name="type"
                            className={styles.select}
                            value={formData.type}
                            onChange={handleChange}
                        >
                            <option value="IN">Inbound (Stock In)</option>
                            <option value="OUT">Outbound (Stock Out)</option>
                        </select>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label} htmlFor="quantity">Quantity</label>
                        <input
                            id="quantity"
                            name="quantity"
                            type="number"
                            min="1"
                            required
                            className={styles.input}
                            value={formData.quantity}
                            onChange={handleChange}
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label} htmlFor="reason">Reason / Notes</label>
                        <textarea
                            id="reason"
                            name="reason"
                            className={styles.textarea}
                            value={formData.reason}
                            onChange={handleChange}
                            placeholder="Optional notes..."
                        />
                    </div>

                    <div className={styles.footer}>
                        <button type="button" className={styles.cancelButton} onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className={styles.submitButton} disabled={loading || loadingItems}>
                            {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                            {loading ? 'Processing...' : 'Record Shipment'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
