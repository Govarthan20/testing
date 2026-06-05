"use client";

import React from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';
import styles from './InventoryChart.module.css';

const fallbackData = [
    { name: 'Electronics', stock: 4000, capacity: 2400 },
    { name: 'Clothing', stock: 3000, capacity: 1398 },
    { name: 'Home', stock: 2000, capacity: 9800 },
    { name: 'Outdoor', stock: 2780, capacity: 3908 },
    { name: 'Toys', stock: 1890, capacity: 4800 },
    { name: 'Books', stock: 2390, capacity: 3800 },
];

interface InventoryChartProps {
    data?: { name: string; stock: number; capacity: number }[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className={styles.tooltip}>
                <p className={styles.tooltipLabel}>{`${label}`}</p>
                <p className={styles.tooltipValue} style={{ color: '#00f3ff' }}>Stock: {payload[0].value}</p>
                {payload[1] && <p className={styles.tooltipValue} style={{ color: '#bc13fe' }}>Capacity: {payload[1].value}</p>}
            </div>
        );
    }
    return null;
};

const InventoryChart = ({ data }: InventoryChartProps) => {
    const chartData = (data && data.length > 0) ? data : fallbackData;
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return <div className={styles.wrapper}><div className={styles.loadingSkeleton} /></div>;
    }

    return (
        <div className={styles.wrapper}>
            <div className={styles.header}>
                <h3 className={styles.title}>Inventory Movement</h3>
                <div className={styles.legend}>
                    <div className={styles.legendItem}><span className={styles.dotCyan}></span>Stock</div>
                    <div className={styles.legendItem}><span className={styles.dotPurple}></span>Capacity</div>
                </div>
            </div>
            <div className={styles.chartContainer}>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={chartData}
                        margin={{ top: 20, right: 20, left: 40, bottom: 60 }}
                        barSize={12}
                        barGap={4}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
                        <XAxis
                            dataKey="name"
                            stroke="#8b9bb4"
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                            interval={0}
                            angle={-25}
                            textAnchor="end"
                            height={70}
                            dx={-5}
                            dy={10}
                        />
                        <YAxis
                            stroke="#8b9bb4"
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value) => value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value}
                            width={40}
                        />
                        <Tooltip
                            content={<CustomTooltip />}
                            cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                            wrapperStyle={{ outline: 'none' }}
                        />
                        <Bar
                            dataKey="stock"
                            fill="#00f3ff"
                            radius={[4, 4, 0, 0]}
                            animationDuration={1500}
                        />
                        <Bar
                            dataKey="capacity"
                            fill="#bc13fe"
                            radius={[4, 4, 0, 0]}
                            animationDuration={1500}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default InventoryChart;
