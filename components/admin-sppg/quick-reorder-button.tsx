"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { RefreshCw, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface QuickReorderButtonProps {
    orderId: string
    items: {
        produk_id: string
        quantity: number
    }[]
}

export function QuickReorderButton({ orderId, items }: QuickReorderButtonProps) {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)

    const handleReorder = async () => {
        setIsLoading(true)

        try {
            const response = await fetch("/api/pesanan", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    items: items.map((item) => ({
                        produk_id: item.produk_id,
                        quantity: item.quantity,
                    })),
                    catatan: `Pesanan ulang dari #${orderId.slice(0, 8)}`,
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || "Gagal membuat pesanan")
            }

            alert("✅ Pesanan berhasil dibuat ulang!")
            router.refresh()
        } catch (error) {
            console.error("Error reordering:", error)
            alert(error instanceof Error ? error.message : "Gagal membuat pesanan ulang")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Button
            onClick={handleReorder}
            disabled={isLoading}
            variant="outline"
            size="sm"
            className="border-emerald-500 text-emerald-600 hover:bg-emerald-50"
        >
            {isLoading ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Memproses...
                </>
            ) : (
                <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Pesan Lagi
                </>
            )}
        </Button>
    )
}
