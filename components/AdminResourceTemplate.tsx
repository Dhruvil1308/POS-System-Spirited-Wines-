'use client'

import { useState, useEffect } from 'react'
import {
    Plus,
    Search,
    Edit,
    Trash2,
    ChevronLeft,
    ChevronRight,
    ArrowUpDown,
    ArrowRight,
    Loader2,
    X,
    CheckCircle2
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { animate } from 'animejs'

interface Resource {
    id: number
    [key: string]: any
}

interface Field {
    label: string
    key: string
    type: 'text' | 'number' | 'email' | 'select' | 'textarea' | 'password'
    options?: { label: string; value: any }[]
    required?: boolean
}

interface PageProps {
    title: string
    description: string
    icon: any
    resourceName: string
    columns: { label: string; key: string; align?: 'left' | 'center' | 'right' }[]
    apiPath: string
    fields?: Field[]
}

export function AdminResourceTemplate({ title, description, icon: Icon, resourceName, columns, apiPath, fields = [] }: PageProps) {
    const [data, setData] = useState<Resource[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [showModal, setShowModal] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [editingId, setEditingId] = useState<number | null>(null)
    const [formData, setFormData] = useState<Record<string, any>>({})

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost/POS%20Project/api'

    const fetchData = async () => {
        try {
            setLoading(true)
            const token = localStorage.getItem('token')
            const res = await fetch(`${apiUrl}${apiPath}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })

            const text = await res.text();
            let result = null;
            try {
                result = JSON.parse(text);
            } catch (e) {
                console.error(`Failed to parse ${resourceName} JSON:`, text);
            }

            if (!res.ok) {
                if (res.status === 401 || res.status === 403) {
                    console.warn(`${resourceName} access denied (403/401).`)
                } else {
                    console.error(`${resourceName} fetch failed:`, result?.error || 'Unknown error');
                }
                setData([])
                setLoading(false)
                return
            }

            if (Array.isArray(result)) {
                setData(result)
            } else if (result && typeof result === 'object') {
                const arrayKey = Object.keys(result).find(key => Array.isArray(result[key]))
                if (arrayKey) {
                    setData(result[arrayKey])
                } else {
                    setData([])
                }
            } else {
                setData([])
            }
            setLoading(false)
        } catch (err) {
            console.error(err)
            setData([])
            setLoading(false)
        }
    }

    useEffect(() => {
        if (!loading && document.querySelectorAll('.table-row').length > 0) {
            animate('.table-row', {
                opacity: [0, 1],
                translateX: [-10, 0],
                delay: (el, i) => i * 30,
                ease: 'outExpo',
                duration: 800
            })
        }
    }, [loading, data])

    useEffect(() => {
        fetchData()
    }, [apiPath])

    const handleAdd = () => {
        setEditingId(null)
        setFormData({})
        setShowModal(true)
    }

    const handleEdit = (item: Resource) => {
        setEditingId(item.id)
        const initialForm: any = {}
        fields.forEach(f => {
            initialForm[f.key] = item[f.key] !== undefined && item[f.key] !== null ? item[f.key] : ''
        })
        setFormData(initialForm)
        setShowModal(true)
    }

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this record?')) return
        try {
            const token = localStorage.getItem('token')
            const res = await fetch(`${apiUrl}${apiPath}/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            })
            if (res.ok) {
                fetchData()
            } else {
                const err = await res.json()
                alert(err.error || 'Deletion failed')
            }
        } catch (err) {
            console.error(err)
            alert('An error occurred during deletion')
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)
        try {
            const token = localStorage.getItem('token')
            const url = editingId ? `${apiUrl}${apiPath}/${editingId}` : `${apiUrl}${apiPath}`
            const method = editingId ? 'PUT' : 'POST'

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            })

            if (res.ok) {
                setShowModal(false)
                fetchData()
            } else {
                const err = await res.json()
                alert(err.error || 'Operation failed')
            }
        } catch (err) {
            console.error(err)
        } finally {
            setIsSubmitting(false)
        }
    }

    const filteredData = data.filter(item =>
        Object.values(item).some(val =>
            String(val).toLowerCase().includes(search.toLowerCase())
        )
    )

    return (
        <div className="space-y-8 pb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-dark font-outfit uppercase tracking-tight">{title}</h2>
                    <p className="text-purple-800 mt-1 italic text-sm font-semibold">{description}</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-600 group-focus-within:text-primary transition-colors" size={18} />
                        <input
                            type="text"
                            placeholder={`Search ${resourceName}...`}
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="bg-white border border-purple-100 rounded-2xl pl-12 pr-6 py-3 w-64 focus:ring-2 focus:ring-primary/10 focus:border-primary/20 outline-none transition-all text-sm font-semibold text-purple-900 placeholder:text-purple-600"
                        />
                    </div>
                    {fields.length > 0 && (
                        <button
                            onClick={handleAdd}
                            className="premium-button flex items-center gap-2 uppercase text-[10px] tracking-widest font-black shadow-lg shadow-primary/20"
                        >
                            <Plus size={18} />
                            New {resourceName.slice(0, -1)}
                        </button>
                    )}
                </div>
            </div>

            <div className="glass-card rounded-[40px] overflow-hidden border-purple-50 shadow-xl bg-white/80">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-purple-100 bg-purple-50/50">
                                {columns.map((col, i) => (
                                    <th key={i} className={cn(
                                        "px-8 py-6 text-[10px] font-black text-purple-700 uppercase tracking-[0.2em]",
                                        col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''
                                    )}>
                                        {col.label}
                                    </th>
                                ))}
                                <th className="px-8 py-6 text-[10px] font-black text-purple-700 uppercase tracking-[0.2em] text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-purple-50">
                            {loading ? (
                                [...Array(5)].map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan={columns.length + 1} className="px-8 py-6 h-20 bg-purple-50/30" />
                                    </tr>
                                ))
                            ) : filteredData.length === 0 ? (
                                <tr>
                                    <td colSpan={columns.length + 1} className="px-8 py-20 text-center text-purple-600 font-bold uppercase tracking-[0.4em] text-[10px] opacity-60">
                                        No Records Found
                                    </td>
                                </tr>
                            ) : (
                                filteredData.map((item) => (
                                    <tr key={item.id} className="table-row group hover:bg-purple-50/80 transition-colors cursor-pointer border-l-2 border-l-transparent hover:border-l-primary">
                                        {columns.map((col, i) => (
                                            <td key={i} className={cn(
                                                "px-8 py-6",
                                                col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''
                                            )}>
                                                {i === 0 ? (
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 rounded-xl bg-purple-50/50 border border-purple-100 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                                            <Icon size={18} />
                                                        </div>
                                                        <span className="text-primary font-black text-sm tracking-tight uppercase">{item[col.key] ?? 'N/A'}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-sm font-bold text-purple-900">{item[col.key] ?? '-'}</span>
                                                )}
                                            </td>
                                        ))}
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleEdit(item)}
                                                    className="w-9 h-9 rounded-xl bg-purple-50/50 border border-purple-100 flex items-center justify-center text-purple-800 hover:text-primary transition-all"
                                                >
                                                    <Edit size={14} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(item.id)}
                                                    className="w-9 h-9 rounded-xl bg-purple-50/50 border border-purple-100 flex items-center justify-center text-purple-800 hover:text-red-500 transition-all"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Dynamic Form Modal */}
            {showModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-md bg-black/20">
                    <div className="glass-card rounded-[40px] p-10 w-full max-w-lg relative overflow-hidden border-purple-100 bg-white shadow-2xl">
                        <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-primary/5 rounded-full blur-[80px]" />
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="text-2xl font-black text-dark mb-2 font-outfit tracking-tight uppercase">
                                    {editingId ? 'Edit Record' : `New ${resourceName.slice(0, -1)}`}
                                </h3>
                                <p className="text-purple-800 italic text-sm">Fill in the details for the operational ledger.</p>
                            </div>
                            <button onClick={() => setShowModal(false)} className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-600 hover:text-red-500 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5 relative z-10 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
                            {fields.map((field) => (
                                <div key={field.key} className="space-y-1.5">
                                    <label className="text-[10px] font-black text-purple-900 uppercase tracking-widest ml-1">{field.label}</label>
                                    {field.type === 'textarea' ? (
                                        <textarea
                                            value={formData[field.key] ?? ''}
                                            onChange={e => setFormData({ ...formData, [field.key]: e.target.value })}
                                            className="input-field w-full font-semibold min-h-[100px] py-3"
                                            required={field.required}
                                        />
                                    ) : field.type === 'select' ? (
                                        <select
                                            value={formData[field.key] ?? ''}
                                            onChange={e => setFormData({ ...formData, [field.key]: e.target.value })}
                                            className="input-field w-full font-semibold cursor-pointer"
                                            required={field.required}
                                        >
                                            <option value="">Select Option</option>
                                            {field.options?.map(opt => (
                                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                                            ))}
                                        </select>
                                    ) : (
                                        <input
                                            type={field.type}
                                            value={formData[field.key] ?? ''}
                                            onChange={e => setFormData({ ...formData, [field.key]: e.target.value })}
                                            className="input-field w-full font-semibold"
                                            required={field.required}
                                        />
                                    )}
                                </div>
                            ))}

                            <div className="flex gap-4 pt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-4 rounded-2xl bg-purple-50 border border-purple-100 text-purple-800 font-bold hover:bg-purple-100 transition-colors uppercase tracking-widest text-xs"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex-1 py-4 rounded-2xl bg-primary text-white font-black shadow-lg shadow-primary/20 hover:bg-opacity-90 transition-all uppercase tracking-widest text-xs flex items-center justify-center gap-2 group"
                                >
                                    {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle2 size={18} className="group-hover:rotate-12 transition-transform" />}
                                    {isSubmitting ? 'Processing...' : editingId ? 'Update Record' : 'Create Entry'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
