'use client'

import { History } from 'lucide-react'
import { AdminResourceTemplate } from '@/components/AdminResourceTemplate'

export default function SalesPage() {
    return (
        <AdminResourceTemplate
            title="Transaction Journal"
            description="Complete history of all sales and financial operations."
            icon={History}
            resourceName="Sales"
            apiPath="/admin/sales"
            columns={[
                { label: 'Receipt No.', key: 'receipt_number' },
                { label: 'Gross Total', key: 'total', align: 'right' },
                { label: 'Method', key: 'payment_method', align: 'center' },
                { label: 'Date Time', key: 'created_at' }
            ]}
            fields={[
                { label: 'Receipt Reference', key: 'receipt_number', type: 'text', required: true },
                { label: 'Transaction Total ($)', key: 'total', type: 'number', required: true },
                {
                    label: 'Payment Method',
                    key: 'payment_method',
                    type: 'select',
                    options: [
                        { label: 'Cash Payment', value: 'CASH' },
                        { label: 'Card Payment', value: 'CARD' },
                        { label: 'Digital Wallet', value: 'WALLET' }
                    ],
                    required: true
                }
            ]}
        />
    )
}
