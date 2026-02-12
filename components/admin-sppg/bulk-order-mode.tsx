"use client"

import { useState, useRef, KeyboardEvent } from "react"
import { useRouter } from "next/navigation"
import { Produk } from "@prisma/client"
import { Zap, ShoppingCart, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

interface BulkOrderModeProps {
    products: Produk[]
}

export function BulkOrderMode({ products }: BulkOrderModeProps) {
    const router = useRouter()
    const [quantities, setQuantities] = useState<Record<string, number>>({})
    const [catatan, setCatatan] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const inputRefs = useRef<Record<string, HTMLInputElement | null>>({})

    const handleQuantityChange = (productId: string, value: string) => {
        const qty = parseInt(value) || 0
        setQuantities((prev) => ({
            ...prev,
            [productId]: qty,
        }))
    }

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>, index: number) => {
        if (e.key === "Enter" || e.key === "Tab") {
            e.preventDefault()
            const nextIndex = index + 1
            if (nextIndex < products.length) {
                const nextProductId = products[nextIndex].id
                inputRefs.current[nextProductId]?.focus()
                inputRefs.current[nextProductId]?.select()
            }
        }
    }

    const handleSubmitOrder = async () => {
        const items = Object.entries(quantities)
            .filter(([_, qty]) => qty > 0)
            .map(([produk_id, quantity]) => ({
                produk_id,
                quantity,
            }))

        if (items.length === 0) {
            alert("Silakan masukkan quantity untuk minimal 1 produk")
            return
        }

        setIsSubmitting(true)

        try {
            const response = await fetch("/api/pesanan", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    items,
                    catatan: catatan.trim() || null,
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || "Gagal membuat pesanan")
            }

            alert(`✅ Pesanan berhasil dibuat dengan ${items.length} item!`)
            setQuantities({})
            setCatatan("")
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
            SEMBAKO: "bg-blue-100 text-blue-700 border-blue-200",
            SAYUR: "bg-green-100 text-green-700 border-green-200",
            PROTEIN: "bg-red-100 text-red-700 border-red-200",
            BUMBU: "bg-amber-100 text-amber-700 border-amber-200",
        }
        return colors[kategori] || "bg-gray-100 text-gray-700 border-gray-200"
    }

    const totalItems = Object.values(quantities).reduce((sum, qty) => sum + qty, 0)
    const totalPrice = products.reduce((sum, product) => {
        const qty = quantities[product.id] || 0
        return sum + product.harga_jual * qty
    }, 0)

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
                <div className="flex items-center gap-3 mb-2">
                    <Zap className="h-8 w-8" />
                    <h2 className="text-2xl font-bold">Bulk Order Mode</h2>
                </div>
                <p className="text-purple-100">
                    Input quantity untuk semua produk sekaligus. Tekan <kbd className="bg-purple-700 px-2 py-1 rounded text-xs">Enter</kbd> atau <kbd className="bg-purple-700 px-2 py-1 rounded text-xs">Tab</kbd> untuk pindah ke produk berikutnya.
                </p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-lg shadow-md p-4 border-2 border-gray-100">
                    <p className="text-sm text-gray-600 mb-1">Total Item</p>
                    <p className="text-2xl font-bold text-navy-900">{totalItems}</p>
                </div>
                <div className="bg-white rounded-lg shadow-md p-4 border-2 border-gray-100">
                    <p className="text-sm text-gray-600 mb-1">Total Harga</p>
                    <p className="text-2xl font-bold text-emerald-600">
                        {formatRupiah(totalPrice)}
                    </p>
                </div>
            </div>

            {/* Product Grid */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                <div className="bg-gradient-to-r from-slate-50 to-gray-50 px-6 py-4 border-b-2 border-gray-200">
                    <h3 className="font-bold text-navy-900">Daftar Produk</h3>
                    <p className="text-sm text-gray-600">
                        {products.length} produk tersedia
                    </p>
                </div>

                <div className="p-6 space-y-3 max-h-[500px] overflow-y-auto">
                    {products.map((product, index) => (
                        <div
                            key={product.id}
                            className={`flex items-center gap-4 p-4 rounded-lg border-2 transition-all ${quantities[product.id] > 0
                                    ? "border-emerald-500 bg-emerald-50"
                                    : "border-gray-200 bg-gray-50"
                                }`}
                        >
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <h4 className="font-semibold text-navy-900">
                                        {product.nama_barang}
                                    </h4>
                                    <Badge className={`${getCategoryColor(product.kategori)} border text-xs`}>
                                        {product.kategori}
                                    </Badge>
                                </div>
                                <p className="text-sm text-gray-600">
                                    {formatRupiah(product.harga_jual)} / {product.satuan}
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="text-right">
                                    <Input
                                        ref={(el) => (inputRefs.current[product.id] = el)}
                                        type="number"
                                        min="0"
                                        placeholder="0"
                                        value={quantities[product.id] || ""}
                                        onChange={(e) => handleQuantityChange(product.id, e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(e, index)}
                                        className="w-24 text-center text-lg font-bold"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">{product.satuan}</p>
                                </div>
                                {quantities[product.id] > 0 && (
                                    <div className="text-right min-w-[120px]">
                                        <p className="text-sm font-bold text-emerald-600">
                                            {formatRupiah(product.harga_jual * quantities[product.id])}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Catatan */}
            {totalItems > 0 && (
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                    <Label htmlFor="catatan" className="text-base font-semibold mb-2 block">
                        Catatan Pesanan (Opsional)
                    </Label>
                    <Textarea
                        id="catatan"
                        placeholder="Tambahkan catatan untuk pesanan ini..."
                        value={catatan}
                        onChange={(e) => setCatatan(e.target.value)}
                        rows={3}
                        className="resize-none"
                    />
                </div>
            )}

            {/* Submit Button */}
            {totalItems > 0 && (
                <div className="sticky bottom-4 bg-white rounded-xl shadow-2xl border-2 border-emerald-500 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <p className="text-sm text-gray-600">Total Pesanan</p>
                            <p className="text-3xl font-bold text-emerald-600">
                                {formatRupiah(totalPrice)}
                            </p>
                            <p className="text-sm text-gray-600">{totalItems} item</p>
                        </div>
                        <Button
                            onClick={handleSubmitOrder}
                            disabled={isSubmitting}
                            size="lg"
                            className="bg-emerald-500 hover:bg-emerald-600 text-lg px-8 h-14"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                    Memproses...
                                </>
                            ) : (
                                <>
                                    <ShoppingCart className="mr-2 h-5 w-5" />
                                    Buat Pesanan
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    )
}
