'use client'

import { useState, useEffect } from 'react'
import { TicketPercent } from 'lucide-react'
import { AdminResourceTemplate } from '@/components/AdminResourceTemplate'

export default function PromotionsPage() {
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
                    setCategories([
                        { label: 'All Categories', value: '' },
                        ...data.map((c: any) => ({ label: c.name, value: c.id.toString() }))
                    ])
                }
            } catch (err) {
                console.error(err)
            }
        }
        fetchCategories()
    }, [])

    return (
        <AdminResourceTemplate
            title="Marketing Campaigns"
            description="Active discounts and promotional offers configuration."
            icon={TicketPercent}
            resourceName="Promotions"
            apiPath="/admin/promotions"
            columns={[
                { label: 'Promo Title', key: 'name' },
                { label: 'Applied To', key: 'categoryName' },
                { label: 'Type', key: 'discountType' },
                { label: 'Value', key: 'discountValue' },
                { label: 'Status', key: 'active' }
            ]}
            fields={[
                { label: 'Campaign Title', key: 'name', type: 'text', required: true },
                {
                    label: 'Discount Type',
                    key: 'discountType',
                    type: 'select',
                    options: [
                        { label: 'Percentage (%)', value: 'PERCENT' },
                        { label: 'Fixed Amount ($)', value: 'AMOUNT' }
                    ],
                    required: true
                },
                { label: 'Discount Value', key: 'discountValue', type: 'number', required: true },
                {
                    label: 'Category Restriction (Optional)',
                    key: 'categoryId',
                    type: 'select',
                    options: categories
                },
                { label: 'Start Date', key: 'startAt', type: 'text' },
                { label: 'End Date', key: 'endAt', type: 'text' }
            ]}
        />
    )
}
