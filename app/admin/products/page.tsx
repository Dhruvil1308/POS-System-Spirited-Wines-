'use client'

import { useState, useEffect } from 'react'
import { Package } from 'lucide-react'
import { AdminResourceTemplate } from '@/components/AdminResourceTemplate'

export default function ProductsPage() {
    const [categories, setCategories] = useState<{ label: string, value: string }[]>([])
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost/POS%20Project/api'

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await fetch(`${apiUrl}/admin/categories`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                })
                const data = await res.json()
                if (Array.isArray(data)) {
                    setCategories(data.map((c: any) => ({ label: c.name, value: c.id.toString() })))
                }
            } catch (err) {
                console.error(err)
            }
        }
        fetchCategories()
    }, [])

    return (
        <AdminResourceTemplate
            title="Asset Portfolio"
            description="Manage your high-end inventory and product catalog."
            icon={Package}
            resourceName="Products"
            apiPath="/admin/products"
            columns={[
                { label: 'Item Identity', key: 'name' },
                { label: 'Classification', key: 'category_name' },
                { label: 'Stock Level', key: 'stock' },
                { label: 'Market Price', key: 'price', align: 'right' },
            ]}
            fields={[
                { label: 'Product Title', key: 'name', type: 'text', required: true },
                { label: 'Stock Keeping Unit (SKU)', key: 'sku', type: 'text', required: true },
                {
                    label: 'Primary Classification',
                    key: 'category_id',
                    type: 'select',
                    options: categories,
                    required: true
                },
                { label: 'Market Price ($)', key: 'price', type: 'number', required: true },
                { label: 'Inventory Count', key: 'stock', type: 'number', required: true }
            ]}
        />
    )
}
