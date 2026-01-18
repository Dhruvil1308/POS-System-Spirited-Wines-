'use client'

import { Users } from 'lucide-react'
import { AdminResourceTemplate } from '@/components/AdminResourceTemplate'

export default function UsersPage() {
    return (
        <AdminResourceTemplate
            title="Operational Team"
            description="Manage staff accounts and access privileges."
            icon={Users}
            resourceName="Team Members"
            apiPath="/admin/users"
            columns={[
                { label: 'Staff Identity', key: 'name' },
                { label: 'Access Level', key: 'role' },
                { label: 'Email Address', key: 'email' },
                { label: 'Status', key: 'active' }
            ]}
            fields={[
                { label: 'Full Name', key: 'name', type: 'text', required: true },
                { label: 'Email Address', key: 'email', type: 'email', required: true },
                { label: 'Password', key: 'password', type: 'password', required: true },
                {
                    label: 'Access Role',
                    key: 'role',
                    type: 'select',
                    options: [
                        { label: 'Super Admin / Owner', value: 'OWNER' },
                        { label: 'Store Manager', value: 'MANAGER' },
                        { label: 'Cashier / Operator', value: 'CASHIER' }
                    ],
                    required: true
                }
            ]}
        />
    )
}
