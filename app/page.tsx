'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
    Wine,
    Search,
    ShoppingCart,
    Trash2,
    CreditCard,
    Banknote,
    Split,
    CheckCircle2,
    Plus,
    Minus,
    History,
    LayoutDashboard,
    ShieldCheck,
    Users,
    X,
    Loader2,
    LogOut
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { animate } from 'animejs'
import Link from 'next/link'

interface Product {
    id: number
    name: string
    sku: string
    price: string
    stock: number
    category: { id: number; name: string }
    isAlcohol?: boolean
}

interface CartItem {
    productId: number
    product: Product
    quantity: number
}

export default function POSPage() {
    const [products, setProducts] = useState<Product[]>([])
    const [cart, setCart] = useState<CartItem[]>([])
    const [search, setSearch] = useState('')
    const [loading, setLoading] = useState(true)
    const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'split'>('cash')
    const [ageVerified, setAgeVerified] = useState(false)
    const [showAgeModal, setShowAgeModal] = useState(false)
    const [selectedCategory, setSelectedCategory] = useState('All Products')
    const [categories, setCategories] = useState<{ id: number; name: string }[]>([])
    const [registerId, setRegisterId] = useState<number | null>(null)
    const [customers, setCustomers] = useState<{ id: number; name: string; phone: string }[]>([])
    const [selectedCustomer, setSelectedCustomer] = useState<{ id: number; name: string; phone: string } | null>(null)
    const [customerSearch, setCustomerSearch] = useState('')
    const [isAuthenticating, setIsAuthenticating] = useState(true)
    const [user, setUser] = useState<{ name: string; role: string } | null>(null)

    const router = useRouter()
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost/POS%20Project/api'
    const barcodeInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        const token = localStorage.getItem('token')
        const userData = localStorage.getItem('user')
        if (!token) {
            router.replace('/admin/login')
        } else {
            setIsAuthenticating(false)
            if (userData) setUser(JSON.parse(userData))
            fetchProducts()
            fetchCurrentRegister()
            fetchCustomers()
            fetchCategories()
        }

        // Auto focus barcode input
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === '/' && (e.ctrlKey || e.metaKey)) {
                barcodeInputRef.current?.focus()
            }
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [])

    const fetchCurrentRegister = async () => {
        try {
            const token = localStorage.getItem('token')
            const res = await fetch(`${apiUrl}/register/current`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })
            if (res.ok) {
                const data = await res.json()
                setRegisterId(data.id)
            } else if (res.status === 404) {
                // Auto-open a register if none found (for demo/simplicity)
                openRegister()
            }
        } catch (err) {
            console.error(`Register fetch failed at ${apiUrl}/register/current`, err)
        }
    }

    const fetchCustomers = async () => {
        try {
            const token = localStorage.getItem('token')
            const res = await fetch(`${apiUrl}/admin/customers`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })
            if (res.ok) {
                const data = await res.json()
                setCustomers(data)
            }
        } catch (err) {
            console.error(`Customer fetch failed at ${apiUrl}/admin/customers`, err)
        }
    }

    const fetchCategories = async () => {
        try {
            const token = localStorage.getItem('token')
            const res = await fetch(`${apiUrl}/admin/categories`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })
            if (res.ok) {
                const data = await res.json()
                setCategories(data)
            }
        } catch (err) {
            console.error(`Category fetch failed`, err)
        }
    }

    const openRegister = async () => {
        try {
            const token = localStorage.getItem('token')
            const res = await fetch(`${apiUrl}/register/open`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ openingCash: 100 })
            })
            if (res.ok) {
                const data = await res.json()
                setRegisterId(data.id)
            }
        } catch (err) {
            console.error('Register open failed', err)
        }
    }

    const handleCompleteOrder = async () => {
        if (!registerId) {
            alert('No open register found. Please open a register first.')
            return
        }

        try {
            const token = localStorage.getItem('token')
            const res = await fetch(`${apiUrl}/sales`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    registerId,
                    items: cart.map(item => ({
                        productId: item.productId,
                        quantity: item.quantity
                    })),
                    paymentMethod,
                    ageVerified: ageVerified,
                    customer: selectedCustomer
                })
            })

            if (res.ok) {
                setCart([])
                setAgeVerified(false)
                alert('Order completed successfully!')
                fetchProducts() // Refresh stock
            } else {
                const data = await res.json()
                alert(`Error: ${data.error || 'Failed to complete order'}`)
            }
        } catch (err) {
            console.error('Checkout failed', err)
            alert('Network error during checkout')
        }
    }

    useEffect(() => {
        if (!loading) {
            animate('.product-card', {
                scale: [0.95, 1],
                opacity: [0, 1],
                delay: (el, i) => i * 20,
                ease: 'outExpo',
                duration: 800
            })
        }
    }, [loading, products])

    const fetchProducts = async () => {
        try {
            const token = localStorage.getItem('token')
            const res = await fetch(`${apiUrl}/products`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })
            const data = await res.json()
            setProducts(Array.isArray(data) ? data : [])
            setLoading(false)
        } catch (err) {
            console.error(`Products fetch failed at ${apiUrl}/products`, err)
            setProducts([])
            setLoading(false)
        }
    }

    const addToCart = (product: Product) => {
        if (product.stock <= 0) return

        if (product.isAlcohol && !ageVerified) {
            setShowAgeModal(true)
            return
        }

        setCart(prev => {
            const existing = prev.find(item => item.productId === product.id)
            if (existing) {
                if (existing.quantity >= product.stock) return prev
                return prev.map(item =>
                    item.productId === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                )
            }
            return [...prev, { productId: product.id, product, quantity: 1 }]
        })

        // Animation feedback
        animate(`#product-${product.id}`, {
            scale: [1, 1.05, 1],
            duration: 300,
            ease: 'inOutQuad'
        })
    }

    const subtotal = cart.reduce((sum, item) => sum + parseFloat(item.product.price) * item.quantity, 0)
    const tax = subtotal * 0.0825
    const total = subtotal + tax

    const filteredProducts = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.sku.toLowerCase().includes(search.toLowerCase())
        const matchesCategory = selectedCategory === 'All Products' || p.category.name === selectedCategory
        return matchesSearch && matchesCategory
    })

    const [showCustomerModal, setShowCustomerModal] = useState(false)
    const [customerData, setCustomerData] = useState({ name: '', phone: '' })

    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        router.replace('/admin/login')
    }

    const handleAddCustomer = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const token = localStorage.getItem('token')
            const res = await fetch(`${apiUrl}/admin/customers`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(customerData)
            })
            if (res.ok) {
                setShowCustomerModal(false)
                setCustomerData({ name: '', phone: '' })
                fetchCustomers()
                alert('Customer added successfully!')
            }
        } catch (err) {
            console.error(err)
        }
    }

    if (isAuthenticating) {
        return (
            <div className="h-screen w-full flex flex-col items-center justify-center bg-[#09090B] gap-4">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-purple-600">Securing Session...</p>
            </div>
        )
    }

    return (
        <div className="flex h-screen bg-white text-purple-900 overflow-hidden font-sans">
            {/* Left Sidebar Menu */}
            <nav className="w-24 border-r border-white/5 flex flex-col items-center py-8 gap-8 bg-[#09090B] shadow-2xl relative z-30">
                <Link href="/admin">
                    <div className="h-10 px-3 rounded-xl bg-primary border border-white/10 flex items-center justify-center shadow-md hover:opacity-90 transition-all group overflow-hidden">
                        <Image
                            src="/logo.avif"
                            alt="Logo"
                            width={100}
                            height={36}
                            className="h-full w-auto object-contain filter drop-shadow-[0_0_8px_rgba(255,255,255,0.1)] group-hover:scale-110 transition-transform duration-500"
                        />
                    </div>
                </Link>
                <div className="flex flex-col gap-4">
                    <button className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/20">
                        <ShoppingCart size={22} />
                    </button>
                    <Link href="/admin/sales">
                        <button className="w-12 h-12 rounded-2xl text-purple-300/40 hover:text-white hover:bg-white/5 flex items-center justify-center transition-all">
                            <History size={22} />
                        </button>
                    </Link>
                    <Link href="/admin">
                        <button className="w-12 h-12 rounded-2xl text-purple-300/40 hover:text-white hover:bg-white/5 flex items-center justify-center transition-all">
                            <LayoutDashboard size={22} />
                        </button>
                    </Link>
                </div>

                <div className="mt-auto mb-4">
                    <button 
                        onClick={handleLogout}
                        className="w-12 h-12 rounded-2xl text-red-400 hover:text-white hover:bg-red-500/20 flex items-center justify-center transition-all group relative"
                        title="Logout"
                    >
                        <LogOut size={22} />
                        <span className="absolute left-full ml-4 px-2 py-1 bg-red-500 text-white text-[10px] font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                            LOGOUT
                        </span>
                    </button>
                </div>
            </nav>

            {/* Main POS Content */}
            <main className="flex-1 flex flex-col bg-transparent p-6 overflow-hidden">
                {/* Top Header */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-black font-outfit text-primary uppercase tracking-tight">Terminal Station</h1>
                        <p className="text-purple-600 text-xs font-bold uppercase tracking-widest">Operator: {user?.name || 'Admin'} • Online</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setShowCustomerModal(true)}
                            className="px-5 py-3 rounded-2xl bg-white border border-purple-100 text-primary font-black uppercase text-[10px] tracking-widest shadow-sm hover:bg-purple-50 transition-all flex items-center gap-2"
                        >
                            <Plus size={16} />
                            Add Customer
                        </button>
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-600 group-focus-within:text-primary transition-colors" size={18} />
                            <input
                                type="text"
                                placeholder="Search products (Ctrl+/)..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                ref={barcodeInputRef}
                                className="bg-white border border-purple-100 rounded-2xl pl-12 pr-6 py-3 w-80 focus:ring-2 focus:ring-primary/10 focus:border-primary/20 outline-none transition-all text-sm font-semibold text-purple-900"
                            />
                        </div>
                    </div>
                </div>

                {/* Categories / Filters */}
                <div className="flex gap-3 mb-6 overflow-x-auto pb-2 scrollbar-hide">
                    {['All Products', ...categories.map(c => c.name)].map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={cn(
                                "px-6 py-2 rounded-xl border transition-all whitespace-nowrap font-bold text-[10px] uppercase tracking-widest",
                                selectedCategory === cat
                                    ? "bg-primary text-white border-primary shadow-lg shadow-primary/10"
                                    : "bg-white border-purple-100 text-purple-700 hover:bg-purple-50 hover:text-primary"
                            )}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Product Grid */}
                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                    {loading ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
                            {[...Array(10)].map((_, i) => (
                                <div key={i} className="h-48 rounded-3xl bg-purple-50/50 animate-pulse" />
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
                            {filteredProducts.map((p) => (
                                <div
                                    id={`product-${p.id}`}
                                    key={p.id}
                                    onClick={() => addToCart(p)}
                                    className={cn(
                                        "product-card glass-card rounded-[32px] p-5 cursor-pointer flex flex-col justify-between transition-all duration-300 relative group overflow-hidden",
                                        p.stock === 0 ? "opacity-50 grayscale" : "hover:border-primary/20 active:scale-95 hover:translate-y-[-4px] hover:shadow-2xl hover:shadow-primary/5"
                                    )}
                                >
                                    <div className="absolute top-[-20%] right-[-20%] w-32 h-32 bg-primary/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />

                                    <div>
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="w-10 h-10 rounded-xl bg-purple-50/50 flex items-center justify-center text-primary border border-purple-100">
                                                <Wine size={20} />
                                            </div>
                                            <span className="text-[9px] font-black uppercase tracking-widest text-purple-600 bg-purple-50/30 border border-purple-100 px-2 py-1 rounded-lg">
                                                {p.stock} STOCK
                                            </span>
                                        </div>
                                        <h3 className="font-bold text-primary text-sm leading-tight group-hover:text-purple-700 transition-colors uppercase tracking-tight">{p.name}</h3>
                                        <p className="text-[10px] text-purple-600 font-bold uppercase mt-1 tracking-[0.15em]">{p.category.name}</p>
                                    </div>

                                    <div className="mt-6 flex items-center justify-between">
                                        <span className="text-lg font-black text-primary font-outfit tracking-tighter">${parseFloat(p.price).toFixed(2)}</span>
                                        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white scale-0 group-hover:scale-100 transition-transform shadow-lg shadow-primary/20">
                                            <Plus size={16} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>

            {/* Right Checkout Cart */}
            <aside className="w-[420px] bg-white border-l border-purple-50 flex flex-col shadow-2xl">
                <div className="p-8 pb-4 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold font-outfit text-primary flex items-center gap-3 uppercase tracking-tight">
                            Checkout Order
                            <span className="bg-primary text-white text-[10px] px-2 py-0.5 rounded-full font-black">{cart.length}</span>
                        </h2>
                        <button
                            onClick={() => setCart([])}
                            className="text-purple-600 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-xl"
                        >
                            <Trash2 size={20} />
                        </button>
                    </div>

                    {/* Customer Selection */}
                    <div className="relative">
                        <div className="flex items-center gap-2 px-4 py-2 bg-purple-50/50 border border-purple-100 rounded-2xl focus-within:border-primary/40 transition-all">
                            <Users size={16} className="text-purple-600" />
                            <input
                                type="text"
                                placeholder="Search Patron..."
                                value={customerSearch}
                                onChange={(e) => setCustomerSearch(e.target.value)}
                                className="bg-transparent border-none outline-none text-xs font-bold text-primary placeholder:text-purple-600 flex-1"
                            />
                            {selectedCustomer && (
                                <button onClick={() => setSelectedCustomer(null)} className="text-red-400 hover:text-red-600">
                                    <X size={14} />
                                </button>
                            )}
                        </div>

                        {customerSearch && !selectedCustomer && (
                            <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-purple-100 rounded-2xl shadow-xl z-50 max-h-48 overflow-y-auto">
                                {customers.filter(c =>
                                    c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
                                    c.phone.includes(customerSearch)
                                ).map(cust => (
                                    <button
                                        key={cust.id}
                                        onClick={() => {
                                            setSelectedCustomer(cust)
                                            setCustomerSearch(cust.name)
                                        }}
                                        className="w-full text-left px-4 py-3 hover:bg-purple-50 border-b border-purple-50 last:border-0"
                                    >
                                        <p className="text-xs font-black text-primary uppercase">{cust.name}</p>
                                        <p className="text-[9px] text-purple-600 font-bold uppercase tracking-widest">{cust.phone}</p>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Cart Items Area */}
                <div className="flex-1 overflow-y-auto px-8 custom-scrollbar space-y-4">
                    {cart.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center opacity-40 py-20 text-purple-600">
                            <ShoppingCart size={80} strokeWidth={1} className="mb-4" />
                            <p className="font-black uppercase tracking-[0.4em] text-[10px] text-purple-600">Empty Cart</p>
                        </div>
                    ) : (
                        cart.map((item) => (
                            <div key={item.productId} className="flex items-center gap-4 group">
                                <div className="w-12 h-12 rounded-2xl bg-purple-50/50 flex items-center justify-center text-primary shrink-0 group-hover:bg-primary/10 transition-colors border border-purple-100">
                                    <Wine size={20} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-sm font-bold text-primary truncate uppercase tracking-tight">{item.product.name}</h4>
                                    <p className="text-[10px] text-purple-600 font-bold tracking-widest uppercase">${item.product.price} / UNIT</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => {
                                            if (item.quantity > 1) {
                                                setCart(prev => prev.map(i => i.productId === item.productId ? { ...i, quantity: i.quantity - 1 } : i))
                                            } else {
                                                setCart(prev => prev.filter(i => i.productId !== item.productId))
                                            }
                                        }}
                                        className="w-7 h-7 rounded-lg bg-purple-50/50 flex items-center justify-center text-purple-600 hover:text-primary transition-colors border border-purple-100"
                                    >
                                        <Minus size={14} />
                                    </button>
                                    <span className="font-black text-sm w-4 text-center text-primary">{item.quantity}</span>
                                    <button
                                        onClick={() => {
                                            if (item.quantity < item.product.stock) {
                                                setCart(prev => prev.map(i => i.productId === item.productId ? { ...i, quantity: i.quantity + 1 } : i))
                                            }
                                        }}
                                        className="w-7 h-7 rounded-lg bg-purple-50/50 flex items-center justify-center text-purple-600 hover:text-primary transition-colors border border-purple-100"
                                    >
                                        <Plus size={14} />
                                    </button>
                                </div>
                                <div className="text-right pl-2">
                                    <p className="text-sm font-black text-primary font-outfit">${(parseFloat(item.product.price) * item.quantity).toFixed(2)}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Checkout Footer */}
                <div className="p-8 bg-purple-50/30 border-t border-purple-50 space-y-6">
                    <div className="space-y-3">
                        <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                            <span className="text-purple-600">Order Subtotal</span>
                            <span className="text-primary">${subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                            <span className="text-purple-600">VAT / Sales Tax (8.25%)</span>
                            <span className="text-primary">${tax.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-end pt-2">
                            <span className="text-sm font-black text-purple-700 uppercase tracking-widest">Grand Total</span>
                            <span className="text-4xl font-black text-primary font-outfit tracking-tighter">${total.toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        {[
                            { id: 'cash', icon: Banknote, label: 'Cash' },
                            { id: 'card', icon: CreditCard, label: 'Card' },
                            { id: 'split', icon: Split, label: 'Split' },
                        ].map(m => (
                            <button
                                key={m.id}
                                onClick={() => setPaymentMethod(m.id as any)}
                                className={cn(
                                    "flex flex-col items-center justify-center py-4 rounded-3xl border transition-all gap-2",
                                    paymentMethod === m.id
                                        ? "bg-primary border-primary text-white shadow-lg shadow-primary/20"
                                        : "bg-white border-purple-100 text-purple-600 hover:bg-purple-50 hover:text-primary"
                                )}
                            >
                                <m.icon size={20} />
                                <span className="text-[10px] font-black uppercase tracking-widest">{m.label}</span>
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={handleCompleteOrder}
                        disabled={cart.length === 0}
                        className={cn(
                            "premium-button w-full h-16 flex items-center justify-center gap-3 text-lg font-black uppercase tracking-[0.2em] group shadow-2xl shadow-primary/20",
                            cart.length === 0 && "opacity-40 grayscale pointer-events-none"
                        )}
                    >
                        Complete Order
                        <CheckCircle2 size={24} className="group-hover:rotate-12 transition-transform" />
                    </button>
                </div>
            </aside>

            {/* Age Verification Overlay */}
            {showAgeModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-md bg-primary/20">
                    <div className="glass-card rounded-[40px] p-10 w-full max-w-lg text-center relative overflow-hidden border-primary/20 bg-white">
                        <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-primary/5 rounded-full blur-[80px]" />
                        <div className="w-20 h-20 bg-primary/5 text-primary rounded-3xl flex items-center justify-center mx-auto mb-6">
                            <ShieldCheck size={40} />
                        </div>
                        <h2 className="text-3xl font-black text-primary mb-2 font-outfit tracking-tight uppercase">Imperial Guard</h2>
                        <p className="text-purple-700 mb-8 italic text-sm">Legal age verification required for restricted products.</p>
                        <div className="flex gap-4">
                            <button
                                onClick={() => setShowAgeModal(false)}
                                className="flex-1 py-4 rounded-2xl bg-purple-50/50 border border-purple-100 text-purple-700 font-bold hover:bg-purple-100 transition-colors uppercase tracking-widest text-xs"
                            >
                                Reject
                            </button>
                            <button
                                onClick={() => { setAgeVerified(true); setShowAgeModal(false); }}
                                className="flex-1 py-4 rounded-2xl bg-primary text-white font-black shadow-lg shadow-primary/20 hover:bg-opacity-90 transition-colors uppercase tracking-widest text-xs"
                            >
                                Verified (21+)
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Customer Modal */}
            {showCustomerModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-md bg-black/20">
                    <div className="glass-card rounded-[40px] p-10 w-full max-w-md relative overflow-hidden border-purple-100 bg-white shadow-2xl">
                        <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-primary/5 rounded-full blur-[80px]" />
                        <h3 className="text-2xl font-black text-dark mb-2 font-outfit tracking-tight uppercase">New Patron</h3>
                        <p className="text-purple-700 mb-8 italic text-sm">Register a new customer to track loyalty points.</p>

                        <form onSubmit={handleAddCustomer} className="space-y-6 relative z-10">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-purple-700 uppercase tracking-widest ml-1">Full Name</label>
                                <input
                                    autoFocus
                                    type="text"
                                    value={customerData.name}
                                    onChange={(e) => setCustomerData({ ...customerData, name: e.target.value })}
                                    placeholder="e.g. John Doe"
                                    className="input-field w-full font-semibold"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-purple-700 uppercase tracking-widest ml-1">Phone Number</label>
                                <input
                                    type="text"
                                    value={customerData.phone}
                                    onChange={(e) => setCustomerData({ ...customerData, phone: e.target.value })}
                                    placeholder="e.g. +1 234 567 890"
                                    className="input-field w-full font-semibold"
                                    required
                                />
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowCustomerModal(false)}
                                    className="flex-1 py-4 rounded-2xl bg-purple-50/50 border border-purple-100 text-purple-700 font-bold hover:bg-purple-100 transition-colors uppercase tracking-widest text-xs"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-4 rounded-2xl bg-primary text-white font-black shadow-lg shadow-primary/20 hover:bg-opacity-90 transition-colors uppercase tracking-widest text-xs flex items-center justify-center gap-2"
                                >
                                    Register
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
