"use client";

import React, { useRef, useState, useMemo, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, Grid, Edges } from '@react-three/drei';
import { Edit2, Save, X, Trash2, Plus, RefreshCw } from 'lucide-react';
import { Vector3 } from 'three';
import gsap from 'gsap';
import styles from './Warehouse3D.module.css';

// Types
import { InventoryItem } from '@/types';

interface ShelfProps {
    position: [number, number, number];
    items: InventoryItem[];
    label: string;
    selectedItem: InventoryItem | null;
    selectedShelf: string | null;
    searchTerm: string;
    onItemSelect: (item: InventoryItem) => void;
    onShelfSelect: (label: string) => void;
}

const ShelfUnit = ({
    position,
    items,
    label,
    selectedItem,
    selectedShelf,
    searchTerm,
    onItemSelect,
    onShelfSelect
}: ShelfProps) => {
    const groupRef = useRef<any>(null);

    // Map real items to 3D positions
    const shelfItems = useMemo(() => {
        const boxes: { position: [number, number, number]; item: InventoryItem; color: string; isLow: boolean }[] = [];
        const itemsPerLevel = 3;
        const levels = 4;
        const width = 1.8;
        const heightPerLevel = 1.2;

        items.forEach((item, index) => {
            if (index >= levels * itemsPerLevel) return;

            const level = Math.floor(index / itemsPerLevel);
            const slot = index % itemsPerLevel;

            const x = (slot * (width / itemsPerLevel)) - width / 2 + 0.3;
            const y = level * heightPerLevel + 0.3;

            boxes.push({
                position: [x, y, 0] as [number, number, number],
                item: item,
                color: item.quantity < 20 ? '#ff3366' : '#3182ce',
                isLow: item.quantity < 20
            });
        });
        return boxes;
    }, [items]);

    const isShelfSelected = selectedShelf === label;
    const frameColor = isShelfSelected ? '#00f3ff' : '#4a5568';

    // Search matching helper
    const checkMatch = (item: InventoryItem) => {
        if (!searchTerm) return true;
        const lower = searchTerm.toLowerCase();
        return (
            (item.name && item.name.toLowerCase().includes(lower)) ||
            (item.sku && item.sku.toLowerCase().includes(lower)) ||
            (item.category && item.category.toLowerCase().includes(lower))
        );
    };

    return (
        <group ref={groupRef} position={position}
            onClick={(e) => { e.stopPropagation(); onShelfSelect(label); }}
        >
            {/* Rack Frame - Use Edges for robust wireframe without occlusion */}
            <mesh position={[0, 2.4, 0]} raycast={() => null}>
                <boxGeometry args={[2, 4.8, 1]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
                <Edges scale={1} threshold={15} color={frameColor} />
            </mesh>

            {/* Shelves */}
            {[0, 1.2, 2.4, 3.6, 4.8].map((y, i) => (
                <mesh key={i} position={[0, y, 0]}>
                    <boxGeometry args={[2, 0.05, 1]} />
                    <meshStandardMaterial color="#2d3748" />
                </mesh>
            ))}


            {/* Items */}
            {shelfItems.map((box, i) => {
                const isSelected = selectedItem && String(selectedItem.id) === String(box.item.id);
                const isMatch = checkMatch(box.item);

                // Visualization Logic regarding Search
                // If searching, dim non-matches significantly
                // BUT if selected, always show fully opaque!
                const opacity = (searchTerm && !isMatch && !isSelected) ? 0.05 : 1;
                const transparent = !!(searchTerm && !isMatch && !isSelected);

                // If selected, override color or emission
                const emissiveColor = isSelected ? '#ffffff' : (box.isLow ? '#ff3366' : '#000000');
                const emissiveIntensity = isSelected ? 2.0 : (box.isLow && isMatch ? 2 : 0);

                return (
                    <mesh
                        key={box.item.id}
                        position={box.position}
                        onClick={(e) => {
                            e.stopPropagation();
                            // Only allow selecting if it matches (or if no search)
                            if (isMatch) onItemSelect(box.item);
                        }}
                    >
                        <boxGeometry args={[0.5, 0.5, 0.6]} />
                        <meshStandardMaterial
                            color={isSelected ? '#ffff00' : box.color}
                            transparent={true}
                            opacity={opacity}
                            emissive={emissiveColor}
                            emissiveIntensity={emissiveIntensity}
                        />
                    </mesh>
                );
            })}
        </group>
    );
};

const WarehouseScene = ({
    items,
    selectedItem,
    selectedShelf,
    searchTerm,
    onItemSelect,
    onShelfSelect
}: {
    items: InventoryItem[],
    selectedItem: InventoryItem | null,
    selectedShelf: string | null,
    searchTerm: string,
    onItemSelect: (item: InventoryItem) => void,
    onShelfSelect: (label: string) => void
}) => {
    const { camera, controls } = useThree();

    // Camera animation logic
    useEffect(() => {
        if (selectedItem) {
            let targetPos: Vector3 | null = null;

            if (selectedItem.location) {
                // Parse location "Row A-1"
                const match = selectedItem.location.match(/Row ([A-Z])-(\d+)/);
                if (match) {
                    const r = match[1].charCodeAt(0) - 65;
                    const c = parseInt(match[2]) - 1;

                    // Shelf Position
                    const shelfX = (c * 3) - 8;
                    const shelfZ = (r * 6) - 10;

                    // Find index in this shelf
                    // Note: This logic assumes the item is in the 'specificItems' part of the shelf
                    // If we have mixed content, it might be slightly offset if not accounting for 'fillItems', 
                    // but usually located items come first in our render logic.
                    const shelfItems = items.filter(i => i.location === selectedItem.location);
                    const itemInShelfIndex = shelfItems.findIndex(i => i.id === selectedItem.id);

                    if (itemInShelfIndex !== -1) {
                        const itemsPerLevel = 3;
                        const width = 1.8;
                        const heightPerLevel = 1.2;

                        const level = Math.floor(itemInShelfIndex / itemsPerLevel);
                        const slot = itemInShelfIndex % itemsPerLevel;
                        const itemX = (slot * (width / itemsPerLevel)) - width / 2 + 0.3;
                        const itemY = level * heightPerLevel + 0.3;

                        targetPos = new Vector3(shelfX + itemX, itemY, shelfZ);
                    }
                }
            }

            // Fallback to legacy index-based calculation if no location or parsing failed
            if (!targetPos) {
                const globalIndex = items.findIndex(i => i.id === selectedItem.id);

                if (globalIndex !== -1) {
                    // Constants matching ShelfUnit and Scene generation
                    const itemsPerShelf = 12;
                    const itemsPerLevel = 3;
                    const cols = 6;
                    const width = 1.8;
                    const heightPerLevel = 1.2;

                    // Grid Coordinates
                    const shelfIndex = Math.floor(globalIndex / itemsPerShelf);
                    const itemInShelfIndex = globalIndex % itemsPerShelf;

                    const r = Math.floor(shelfIndex / cols);
                    const c = shelfIndex % cols;

                    // Turn off index-based positioning if we are using location-based logic for other items to avoid conflict?
                    // Provided we used the 'unlocated' logic in render, the index of unlocated items 
                    // corresponds to their position in the 'unlocatedItems' array, not the global array.
                    // This fallback is imperfect for the new render logic but suffices for unlocated items if they are contiguous.

                    const shelfX = (c * 3) - 8;
                    const shelfZ = (r * 6) - 10;

                    const level = Math.floor(itemInShelfIndex / itemsPerLevel);
                    const slot = itemInShelfIndex % itemsPerLevel;
                    const itemX = (slot * (width / itemsPerLevel)) - width / 2 + 0.3;
                    const itemY = level * heightPerLevel + 0.3;

                    targetPos = new Vector3(shelfX + itemX, itemY, shelfZ);
                }
            }

            if (targetPos) {
                // Animation
                // Z+4.0 provides a safe viewing distance with less risk of clipping through geometry.
                // Y+0.8 gives a standard viewing height, looking slightly down at the item.
                const camOffset = new Vector3(0, 0.8, 4.0);
                const finalCamPos = targetPos.clone().add(camOffset);

                gsap.to(camera.position, {
                    x: finalCamPos.x,
                    y: finalCamPos.y,
                    z: finalCamPos.z,
                    duration: 1.5,
                    ease: "power2.out"
                });

                if (controls && 'target' in controls) {
                    gsap.to((controls as any).target, {
                        x: targetPos.x,
                        y: targetPos.y,
                        z: targetPos.z,
                        duration: 1.5,
                        ease: "power2.out"
                    });
                }
            }
        }
    }, [selectedItem, items, camera, controls]);

    const rows = 4;
    const cols = 6;
    const shelves = [];
    const itemsPerShelf = 12;

    // Split items into those with explicit location and those without to preserve existing items
    const locatedItems = items.filter(i => i.location);
    const unlocatedItems = items.filter(i => !i.location);
    let unlocatedIndex = 0;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const label = `Row ${String.fromCharCode(65 + r)}-${c + 1}`;

            // Get items explicitly assigned to this shelf
            const specificItems = locatedItems.filter(i => i.location === label);

            // Fill remaining space with unlocated items
            const remainingSpace = Math.max(0, itemsPerShelf - specificItems.length);
            const fillItems = unlocatedItems.slice(unlocatedIndex, unlocatedIndex + remainingSpace);
            unlocatedIndex += fillItems.length;

            const finalShelfItems = [...specificItems, ...fillItems];

            shelves.push(
                <ShelfUnit
                    key={`${r}-${c}`}
                    position={[(c * 3) - 8, 0, (r * 6) - 10]}
                    items={finalShelfItems}
                    label={label}
                    selectedItem={selectedItem}
                    selectedShelf={selectedShelf}
                    searchTerm={searchTerm}
                    onItemSelect={onItemSelect}
                    onShelfSelect={onShelfSelect}
                />
            );
        }
    }

    return (
        <>
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={1.5} color="#00f3ff" />
            <pointLight position={[-10, 10, -10]} intensity={1} color="#bc13fe" />

            <group position={[0, 0, 0]}>
                {shelves}
            </group>

            <Grid
                position={[0, -0.1, 0]}
                args={[40, 40]}
                cellColor="#2a2f45"
                sectionColor="#00f3ff"
                fadeDistance={30}
            />

            <Environment preset="city" />
        </>
    );
};

// Props Type
interface Warehouse3DProps {
    searchTerm?: string;
    focusedItemId?: string | null;
    onClearFocus?: () => void;
}

export default function Warehouse3D({ searchTerm = '', focusedItemId, onClearFocus }: Warehouse3DProps) {
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
    const [selectedShelf, setSelectedShelf] = useState<string | null>(null);

    // Editing State
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState<Partial<InventoryItem>>({});

    // Adding State
    const [isAdding, setIsAdding] = useState(false);
    const [newItemForm, setNewItemForm] = useState({ name: '', sku: '', category: '', quantity: 0 });

    const [isSaving, setIsSaving] = useState(false);

    const loadInventory = () => {
        setLoading(true);
        fetch('/api/items')
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) setInventory(data);
            })
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadInventory();
    }, []);

    // Handle Item Selection Logic (Shared)
    const handleItemSelect = (item: InventoryItem) => {
        setSelectedItem(item);
        setEditForm(item);
        setIsEditing(false);
        setIsAdding(false);
        setSelectedShelf(null);
        if (onClearFocus) onClearFocus();
    };

    // External Focus Effect
    useEffect(() => {
        if (focusedItemId) {
            const target = inventory.find(i => i.id === focusedItemId);
            if (target) {
                // Ensure we clear any shelf selection so the item detail panel appears
                setSelectedShelf(null);
                handleItemSelect(target);
            }
        }
    }, [focusedItemId, inventory]);

    // Filter Logic for Counting only (Not for display positioning)
    const matchCount = useMemo(() => {
        if (!searchTerm) return inventory.length;
        const lower = searchTerm.toLowerCase();
        return inventory.filter(item =>
            (item.name && item.name.toLowerCase().includes(lower)) ||
            (item.sku && item.sku.toLowerCase().includes(lower)) ||
            (item.category && item.category.toLowerCase().includes(lower))
        ).length;
    }, [inventory, searchTerm]);

    const handleShelfSelect = (label: string) => {
        if (selectedShelf !== label) setSelectedShelf(label);
        setSelectedItem(null);
        setIsEditing(false);
        setIsAdding(false);
        if (onClearFocus) onClearFocus();
    };

    const handleMissedClick = () => {
        setSelectedItem(null);
        setSelectedShelf(null);
        setIsEditing(false);
        setIsAdding(false);
        if (onClearFocus) onClearFocus();
    };

    const handleSave = async () => {
        if (!editForm.id) return;
        setIsSaving(true);
        try {
            const res = await fetch('/api/items', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editForm)
            });

            if (res.ok) {
                const updatedItem = await res.json();
                setInventory(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item));

                // Also refetch full inventory to ensure consistency
                loadInventory();

                setSelectedItem(updatedItem);
                setIsEditing(false);
            }
        } catch (error) {
            console.error("Error updating item:", error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!editForm.id) return;
        if (!confirm('Are you sure you want to delete this item?')) return;

        setIsSaving(true);
        try {
            const res = await fetch(`/api/items?id=${editForm.id}`, {
                method: 'DELETE',
            });
            if (res.ok) {
                setInventory(prev => prev.filter(item => item.id !== editForm.id));
                setSelectedItem(null);
                setIsEditing(false);
            }
        } catch (error) {
            console.error("Delete failed", error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleAddItem = async () => {
        if (!newItemForm.name || !newItemForm.sku) return;
        setIsSaving(true);
        try {
            const res = await fetch('/api/items', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...newItemForm,
                    location: selectedShelf // Assign to the currently selected shelf
                })
            });

            if (res.ok) {
                const createdItem = await res.json();

                // Optimistic update
                setInventory(prev => [...prev, createdItem]);

                // Also refetch full inventory to ensure sort order/consistency
                loadInventory();

                setIsAdding(false);
                setSelectedItem(createdItem);
                setSelectedShelf(null);
            }
        } catch (error) {
            console.error("Create failed", error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className={styles.container}>
            {/* Top Left Overlay */}
            <div className={styles.overlay}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <h2 className={styles.title} style={{ margin: 0 }}>Live Warehouse View</h2>
                    <button
                        onClick={loadInventory}
                        disabled={loading}
                        className={styles.btnIcon}
                        title="Refresh Data"
                        style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid var(--border-glass)' }}
                    >
                        <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                    </button>
                </div>
                <div className={styles.legend}>
                    <div className={styles.status}>
                        {loading ? 'Syncing...' : searchTerm ? `${matchCount} Matches` : `${inventory.length} Assets Tracked`}
                    </div>
                </div>
            </div>

            {/* Detail Panel Overlay */}
            {(selectedItem || selectedShelf) && (
                <div className={styles.detailsPanel}>
                    {selectedItem ? (
                        <>
                            <div className={styles.detailsHeader}>
                                {isEditing ? 'Edit Configuration' : 'Item Details'}
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    {!isEditing ? (
                                        <button className={styles.btnIcon} onClick={() => setIsEditing(true)}>
                                            <Edit2 size={14} />
                                        </button>
                                    ) : (
                                        <button className={styles.btnIcon} onClick={() => setIsEditing(false)}>
                                            <X size={14} />
                                        </button>
                                    )}
                                    <button className={styles.btnIcon} onClick={() => {
                                        setSelectedItem(null);
                                        if (onClearFocus) onClearFocus();
                                    }}>
                                        <X size={14} />
                                    </button>
                                </div>
                            </div>

                            {isEditing ? (
                                <div className={styles.editForm}>
                                    <div className={styles.detailRow}>
                                        <span className={styles.detailLabel}>Name</span>
                                        <input
                                            className={styles.inputField}
                                            value={editForm.name || ''}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                                        />
                                    </div>
                                    <div className={styles.detailRow}>
                                        <span className={styles.detailLabel}>SKU</span>
                                        <input
                                            className={styles.inputField}
                                            value={editForm.sku || ''}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, sku: e.target.value }))}
                                        />
                                    </div>
                                    <div className={styles.detailRow}>
                                        <span className={styles.detailLabel}>Category</span>
                                        <input
                                            className={styles.inputField}
                                            value={editForm.category || ''}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, category: e.target.value }))}
                                        />
                                    </div>
                                    <div className={styles.detailRow}>
                                        <span className={styles.detailLabel}>Quantity</span>
                                        <input
                                            type="number"
                                            className={styles.inputField}
                                            value={editForm.quantity || 0}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, quantity: parseInt(e.target.value) || 0 }))}
                                        />
                                    </div>
                                    <div className={styles.actionRow}>
                                        <button className={`${styles.btn} ${styles.btnDanger}`} onClick={handleDelete} disabled={isSaving}>
                                            <Trash2 size={12} style={{ marginRight: '4px' }} /> Delete
                                        </button>
                                        <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSave} disabled={isSaving}>
                                            {isSaving ? 'Saving...' : 'Save'}
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className={styles.detailRow}>
                                        <span className={styles.detailLabel}>Name</span>
                                        <span className={styles.detailValue}>{selectedItem.name}</span>
                                    </div>
                                    <div className={styles.detailRow}>
                                        <span className={styles.detailLabel}>SKU</span>
                                        <span className={styles.detailValue}>{selectedItem.sku}</span>
                                    </div>
                                    <div className={styles.detailRow}>
                                        <span className={styles.detailLabel}>Category</span>
                                        <span className={styles.detailValue}>{selectedItem.category}</span>
                                    </div>
                                    <div className={styles.detailRow}>
                                        <span className={styles.detailLabel}>Quantity</span>
                                        <span className={styles.detailValue}>{selectedItem.quantity}</span>
                                    </div>
                                    {selectedItem.quantity < 20 && (
                                        <div className={styles.lowStockWarning}>Low Stock Alert</div>
                                    )}
                                </>
                            )}
                        </>
                    ) : (
                        // Shelf Selected
                        <>
                            <div className={styles.detailsHeader}>
                                {isAdding ? 'Add New Item' : 'Shelf Actions'}
                                {isAdding && (
                                    <button className={styles.btnIcon} onClick={() => setIsAdding(false)}>
                                        <X size={14} />
                                    </button>
                                )}
                            </div>

                            {isAdding ? (
                                <div className={styles.editForm}>
                                    <div className={styles.detailRow}>
                                        <span className={styles.detailLabel}>Name</span>
                                        <input
                                            className={styles.inputField}
                                            placeholder="Item Name"
                                            value={newItemForm.name}
                                            onChange={(e) => setNewItemForm(prev => ({ ...prev, name: e.target.value }))}
                                        />
                                    </div>
                                    <div className={styles.detailRow}>
                                        <span className={styles.detailLabel}>SKU</span>
                                        <input
                                            className={styles.inputField}
                                            placeholder="SKU-123"
                                            value={newItemForm.sku}
                                            onChange={(e) => setNewItemForm(prev => ({ ...prev, sku: e.target.value }))}
                                        />
                                    </div>
                                    <div className={styles.detailRow}>
                                        <span className={styles.detailLabel}>Category</span>
                                        <input
                                            className={styles.inputField}
                                            placeholder="Gen"
                                            value={newItemForm.category}
                                            onChange={(e) => setNewItemForm(prev => ({ ...prev, category: e.target.value }))}
                                        />
                                    </div>
                                    <div className={styles.detailRow}>
                                        <span className={styles.detailLabel}>Qty</span>
                                        <input
                                            type="number"
                                            className={styles.inputField}
                                            value={newItemForm.quantity}
                                            onChange={(e) => setNewItemForm(prev => ({ ...prev, quantity: parseInt(e.target.value) || 0 }))}
                                        />
                                    </div>
                                    <div className={styles.actionRow}>
                                        <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleAddItem} disabled={isSaving} style={{ width: '100%' }}>
                                            {isSaving ? 'Creating...' : 'Create Item'}
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className={styles.detailRow}>
                                        <span className={styles.detailLabel}>Location</span>
                                        <span className={styles.detailValue}>{selectedShelf}</span>
                                    </div>
                                    <div className={styles.detailRow}>
                                        <span className={styles.detailLabel}>Capacity</span>
                                        <span className={styles.detailValue}>12 Slots</span>
                                    </div>
                                    <div className={styles.actionRow} style={{ marginTop: '20px', borderTop: '1px solid var(--border-glass)' }}>
                                        <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => setIsAdding(true)} style={{ display: 'flex', alignItems: 'center', gap: '6px', width: '100%', justifyContent: 'center' }}>
                                            <Plus size={14} /> Add New Item
                                        </button>
                                    </div>
                                </>
                            )}
                        </>
                    )}
                </div>
            )}

            <Canvas shadows dpr={[1, 2]} onPointerMissed={handleMissedClick}>
                <PerspectiveCamera makeDefault position={[12, 12, 12]} fov={50} />
                <OrbitControls makeDefault enablePan={true} enableZoom={true} autoRotate={false} />
                <WarehouseScene
                    items={inventory}
                    searchTerm={searchTerm}
                    selectedItem={selectedItem}
                    selectedShelf={selectedShelf}
                    onItemSelect={handleItemSelect}
                    onShelfSelect={handleShelfSelect}
                />
            </Canvas>
        </div>
    );
}
