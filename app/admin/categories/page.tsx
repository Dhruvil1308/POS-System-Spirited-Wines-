'use client'

import { Tag } from 'lucide-react'
import { AdminResourceTemplate } from '@/components/AdminResourceTemplate'

export default function CategoriesPage() {
    return (
        <AdminResourceTemplate
            title="Product Divisions"
            description="Classify and organize your inventory assets."
            icon={Tag}
            resourceName="Category"
            apiPath="/admin/categories"
            columns={[
                { label: 'Category Identity', key: 'name' },
                { label: 'Status', key: 'status' }
            ]}
            fields={[
                { label: 'Division Name', key: 'name', type: 'text', required: true }
            ]}
        />
    )
}
