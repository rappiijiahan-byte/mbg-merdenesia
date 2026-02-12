"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { Produk } from "@prisma/client"
import { Search, Minus, Plus, ShoppingCart, X, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

interface CartItem {
    produk: Produk
    quantity: number
}

interface ProductCatalogProps {
    products: Produk[]
}

export function ProductCatalog({ products }: ProductCatalogProps) {
    const router = useRouter()
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedCategory, setSelectedCategory] = useState<string>("ALL")
    const [cart, setCart] = useState<CartItem[]>([])
    const [showCart, setShowCart] = useState(false)
    const [catatan, setCatatan] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Get unique categories
    const categories = useMemo(() => {
        const cats = Array.from(new Set(products.map((p) => p.kategori)))
        return ["ALL", ...cats]
    }, [products])

    // Filter products
    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const matchesSearch = product.nama_barang
                .toLowerCase()
                .includes(searchQuery.toLowerCase())
            const matchesCategory =
                selectedCategory === "ALL" || product.kategori === selectedCategory
            return matchesSearch && matchesCategory && product.is_active
        })
    }, [products, searchQuery, selectedCategory])

    // Cart functions
    const addToCart = (product: Produk) => {
        setCart((prev) => {
            const existing = prev.find((item) => item.produk.id === product.id)
            if (existing) {
                return prev.map((item) =>
                    item.produk.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                )
            }
            return [...prev, { produk: product, quantity: 1 }]
        })
    }

    const updateQuantity = (productId: string, delta: number) => {
        setCart((prev) => {
            return prev
                .map((item) =>
                    item.produk.id === productId
                        ? { ...item, quantity: Math.max(0, item.quantity + delta) }
                        : item
                )
                .filter((item) => item.quantity > 0)
        })
    }

    const removeItem = (productId: string) => {
        setCart((prev) => prev.filter((item) => item.produk.id !== productId))
    }

    const getCartQuantity = (productId: string) => {
        return cart.find((item) => item.produk.id === productId)?.quantity || 0
    }

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)
    const totalPrice = cart.reduce(
        (sum, item) => sum + item.produk.harga_jual * item.quantity,
        0
    )

    const handleSubmitOrder = async () => {
        if (cart.length === 0) return

        setIsSubmitting(true)

        try {
            const response = await fetch("/api/pesanan", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    items: cart.map((item) => ({
                        produk_id: item.produk.id,
                        quantity: item.quantity,
                    })),
                    catatan: catatan.trim() || null,
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || "Gagal membuat pesanan")
            }

            // Success - redirect to order detail or history
            alert("✅ Pesanan berhasil dibuat!")
            setCart([])
            setCatatan("")
            setShowCart(false)
            router.push("/admin-sppg/riwayat")
            router.refresh()
        } catch (error) {
            console.error("Error submitting order:", error)
            alert(error instanceof Error ? error.message : "Gagal membuat pesanan")
        } finally {
            setIsSubmitting(false)
        }
    }

    const formatRupiah = (amount: number) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(amount)
    }

    const getCategoryColor = (kategori: string) => {
        const colors: Record<string, string> = {
            SEMBAKO: "bg-blue-100 text-blue-700",
            SAYUR: "bg-green-100 text-green-700",
            PROTEIN: "bg-red-100 text-red-700",
            BUMBU: "bg-amber-100 text-amber-700",
        }
        return colors[kategori] || "bg-gray-100 text-gray-700"
    }

    return (
        <div className="space-y-4">
            {/* Search and Filter */}
            <div className="sticky top-0 z-30 bg-gray-50 pb-4 space-y-3">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <Input
                        type="text"
                        placeholder="Cari produk..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 h-12"
                    />
                </div>

                <div className="flex gap-2 overflow-x-auto pb-2">
                    {categories.map((cat) => (
                        <Button
                            key={cat}
                            variant={selectedCategory === cat ? "default" : "outline"}
                            size="sm"
                            onClick={() => setSelectedCategory(cat)}
                            className={
                                selectedCategory === cat
                                    ? "bg-emerald-500 hover:bg-emerald-600"
                                    : ""
                            }
                        >
                            {cat === "ALL" ? "Semua" : cat}
                        </Button>
                    ))}
                </div>
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredProducts.map((product) => {
                    const quantity = getCartQuantity(product.id)
                    return (
                        <div
                            key={product.id}
                            className="bg-white rounded-xl shadow-lg border-2 border-gray-100 overflow-hidden hover:border-emerald-500 transition-all"
                        >
                            <div className="p-4">
                                <div className="flex items-start justify-between mb-2">
                                    <h3 className="font-semibold text-navy-900 text-lg">
                                        {product.nama_barang}
                                    </h3>
                                    <Badge className={getCategoryColor(product.kategori)}>
                                        {product.kategori}
                                    </Badge>
                                </div>

                                <p className="text-sm text-gray-600 mb-3">
                                    Satuan: {product.satuan}
                                </p>

                                <div className="mb-4">
                                    <p className="text-2xl font-bold text-emerald-600">
                                        {formatRupiah(product.harga_jual)}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        per {product.satuan}
                                    </p>
                                </div>

                                {quantity === 0 ? (
                                    <Button
                                        onClick={() => addToCart(product)}
                                        className="w-full bg-emerald-500 hover:bg-emerald-600"
                                    >
                                        <Plus className="h-4 w-4 mr-2" />
                                        Tambah ke Keranjang
                                    </Button>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            onClick={() => updateQuantity(product.id, -1)}
                                            className="h-10 w-10"
                                        >
                                            <Minus className="h-4 w-4" />
                                        </Button>
                                        <div className="flex-1 text-center">
                                            <p className="text-lg font-bold">{quantity}</p>
                                            <p className="text-xs text-gray-500">{product.satuan}</p>
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            onClick={() => updateQuantity(product.id, 1)}
                                            className="h-10 w-10"
                                        >
                                            <Plus className="h-4 w-4" />
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>

            {filteredProducts.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                    <p>Tidak ada produk ditemukan</p>
                </div>
            )}

            {/* Floating Cart Button */}
            {totalItems > 0 && (
                <div className="fixed bottom-20 right-4 md:bottom-6 z-40">
                    <Button
                        onClick={() => setShowCart(!showCart)}
                        className="h-14 w-14 rounded-full bg-emerald-500 hover:bg-emerald-600 shadow-2xl relative"
                    >
                        <ShoppingCart className="h-6 w-6" />
                        <Badge className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 flex items-center justify-center bg-red-500">
                            {totalItems}
                        </Badge>
                    </Button>
                </div>
            )}

            {/* Cart Panel */}
            {showCart && totalItems > 0 && (
                <div className="fixed inset-0 bg-black/50 z-50" onClick={() => setShowCart(false)}>
                    <div
                        className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl max-h-[85vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-navy-900">
                                    Keranjang Belanja
                                </h2>
                                <p className="text-sm text-gray-600">{totalItems} item</p>
                            </div>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setShowCart(false)}
                            >
                                <X className="h-5 w-5" />
                            </Button>
                        </div>

                        <div className="p-6 space-y-4">
                            {cart.map((item) => (
                                <div
                                    key={item.produk.id}
                                    className="flex items-center gap-4 bg-gray-50 rounded-lg p-4"
                                >
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-navy-900">
                                            {item.produk.nama_barang}
                                        </h3>
                                        <p className="text-sm text-gray-600">
                                            {formatRupiah(item.produk.harga_jual)} / {item.produk.satuan}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            onClick={() => updateQuantity(item.produk.id, -1)}
                                            className="h-8 w-8"
                                        >
                                            <Minus className="h-3 w-3" />
                                        </Button>
                                        <span className="w-12 text-center font-semibold">
                                            {item.quantity}
                                        </span>
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            onClick={() => updateQuantity(item.produk.id, 1)}
                                            className="h-8 w-8"
                                        >
                                            <Plus className="h-3 w-3" />
                                        </Button>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-emerald-600">
                                            {formatRupiah(item.produk.harga_jual * item.quantity)}
                                        </p>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => removeItem(item.produk.id)}
                                            className="text-red-600 hover:text-red-700 h-6 px-2 text-xs"
                                        >
                                            Hapus
                                        </Button>
                                    </div>
                                </div>
                            ))}

                            {/* Catatan */}
                            <div className="space-y-2 pt-4 border-t">
                                <Label htmlFor="catatan">Catatan Pesanan (Opsional)</Label>
                                <Textarea
                                    id="catatan"
                                    placeholder="Tambahkan catatan untuk pesanan ini..."
                                    value={catatan}
                                    onChange={(e) => setCatatan(e.target.value)}
                                    rows={3}
                                    className="resize-none"
                                />
                            </div>
                        </div>

                        <div className="sticky bottom-0 bg-white border-t px-6 py-4 space-y-4">
                            <div className="flex items-center justify-between text-lg">
                                <span className="font-semibold">Total</span>
                                <span className="font-bold text-emerald-600">
                                    {formatRupiah(totalPrice)}
                                </span>
                            </div>
                            <Button
                                onClick={handleSubmitOrder}
                                disabled={isSubmitting}
                                className="w-full h-12 bg-emerald-500 hover:bg-emerald-600 text-lg"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Memproses...
                                    </>
                                ) : (
                                    "Buat Pesanan"
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
