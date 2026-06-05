export interface InventoryItem {
    id: string;
    name: string;
    sku: string;
    category: string;
    quantity: number;
    warehouse_id?: string;
    created_at?: string;
    unit_value?: number;
    location?: string;
}

export interface AnalyticsData {
    inventoryValue: number;
    capacityUtilization: number;
    stockRotation: string;
    daysOfSupply: number;
    categoryBreakdown?: { name: string; stock: number; capacity: number }[];
}

export interface Movement {
    id: string;
    item_id: string;
    type: 'IN' | 'OUT';
    quantity: number;
    reason?: string;
    user_id?: string;
    created_at: string;
    items?: {
        name: string;
    };
}
