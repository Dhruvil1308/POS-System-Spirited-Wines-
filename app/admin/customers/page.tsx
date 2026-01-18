'use client'

import { Users2 } from 'lucide-react'
import { AdminResourceTemplate } from '@/components/AdminResourceTemplate'

export default function CustomersPage() {
    return (
        <AdminResourceTemplate
            title="Patron Profiles"
            description="Manage customer loyalty and contact information."
            icon={Users2}
            resourceName="Customers"
            apiPath="/admin/customers"
            columns={[
                { label: 'Full Name', key: 'name' },
                { label: 'Mobile No.', key: 'phone' },
                { label: 'Loyalty Points', key: 'loyalty_points', align: 'center' },
                { label: 'Member Since', key: 'created_at' }
            ]}
            fields={[
                { label: 'Full Name', key: 'name', type: 'text', required: true },
                { label: 'Mobile Number', key: 'phone', type: 'text', required: true },
                { label: 'Loyalty Points', key: 'loyalty_points', type: 'number' }
            ]}
        />
    )
}
