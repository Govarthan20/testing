
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Warehouses Table
CREATE TABLE warehouses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    capacity INTEGER NOT NULL DEFAULT 0,
    utilization_percentage NUMERIC(5, 2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Items Table
CREATE TABLE items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    warehouse_id UUID REFERENCES warehouses(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    sku TEXT UNIQUE NOT NULL,
    quantity INTEGER DEFAULT 0,
    location TEXT, -- e.g., 'Zone A-Row 1'
    reorder_level INTEGER DEFAULT 10,
    unit_value NUMERIC(10, 2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Movements Table (Inventory History)
CREATE TABLE movements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    item_id UUID REFERENCES items(id) ON DELETE CASCADE,
    type TEXT CHECK (type IN ('IN', 'OUT', 'ADJUSTMENT')),
    quantity INTEGER NOT NULL,
    reason TEXT,
    user_id UUID, -- Reference to auth.users if using Supabase Auth
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Alerts Table (Real-time notifications)
CREATE TABLE alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    warehouse_id UUID REFERENCES warehouses(id),
    type TEXT CHECK (type IN ('CRITICAL', 'WARNING', 'INFO')),
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_items_warehouse ON items(warehouse_id);
CREATE INDEX idx_movements_item ON movements(item_id);
CREATE INDEX idx_movements_date ON movements(created_at);

-- Function to update warehouse utilization automatically
CREATE OR REPLACE FUNCTION update_warehouse_utilization()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE warehouses
    SET utilization_percentage = (
        SELECT (SUM(quantity)::NUMERIC / warehouses.capacity) * 100
        FROM items
        WHERE items.warehouse_id = warehouses.id
    )
    WHERE id = NEW.warehouse_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update utilization on item changes
CREATE TRIGGER trigger_update_utilization
AFTER INSERT OR UPDATE OF quantity OR DELETE ON items
FOR EACH ROW
EXECUTE FUNCTION update_warehouse_utilization();

-- Seed Data (Optional)
INSERT INTO warehouses (name, capacity) VALUES ('Main Distribution Center', 50000);

-- Role Based Access Control (RLS) policies would go here if using Supabase
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE movements ENABLE ROW LEVEL SECURITY;
