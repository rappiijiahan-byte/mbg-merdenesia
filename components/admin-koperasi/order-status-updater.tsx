"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Loader2 } from "lucide-react"

interface OrderStatusUpdaterProps {
    orderId: string
    currentStatus: string
}

export function OrderStatusUpdater({ orderId, currentStatus }: OrderStatusUpdaterProps) {
    const router = useRouter()
    const [status, setStatus] = useState(currentStatus)
    const [isUpdating, setIsUpdating] = useState(false)

    const handleUpdateStatus = async () => {
        if (status === currentStatus) return

        setIsUpdating(true)

        try {
            const response = await fetch(`/api/pesanan/${orderId}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ status }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || "Gagal mengupdate status")
            }

            alert("✅ Status pesanan berhasil diupdate!")
            router.refresh()
        } catch (error) {
            console.error("Error updating status:", error)
            alert(error instanceof Error ? error.message : "Gagal mengupdate status")
            setStatus(currentStatus) // Reset to original
        } finally {
            setIsUpdating(false)
        }
    }

    return (
        <div className="flex items-center gap-3">
            <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="w-48">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="APPROVED">Disetujui</SelectItem>
                    <SelectItem value="DELIVERED">Selesai</SelectItem>
                    <SelectItem value="CANCELLED">Dibatalkan</SelectItem>
                </SelectContent>
            </Select>

            {status !== currentStatus && (
                <Button
                    onClick={handleUpdateStatus}
                    disabled={isUpdating}
                    size="sm"
                    className="bg-emerald-500 hover:bg-emerald-600"
                >
                    {isUpdating ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Updating...
                        </>
                    ) : (
                        "Update"
                    )}
                </Button>
            )}
        </div>
    )
}
