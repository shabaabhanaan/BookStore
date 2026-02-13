import { NextResponse } from 'next/server';

export async function GET() {
    // Mock data for seller dashboard
    const mockData = {
        stats: {
            totalRevenue: 12450.00,
            orderCount: 23
        },
        orders: [
            {
                id: 1,
                customerName: "John Doe",
                product: "Premium Headphones",
                amount: 299.99,
                status: "Processing",
                date: "2026-02-13"
            },
            {
                id: 2,
                customerName: "Jane Smith",
                product: "Wireless Mouse",
                amount: 79.99,
                status: "Shipped",
                date: "2026-02-12"
            }
        ],
        products: [
            {
                id: 1,
                name: "Premium Headphones",
                price: 299.99,
                stock: 45,
                status: "Active"
            },
            {
                id: 2,
                name: "Wireless Mouse",
                price: 79.99,
                stock: 120,
                status: "Active"
            },
            {
                id: 3,
                name: "Mechanical Keyboard",
                price: 159.99,
                stock: 8,
                status: "Low Stock"
            }
        ]
    };

    return NextResponse.json(mockData);
}