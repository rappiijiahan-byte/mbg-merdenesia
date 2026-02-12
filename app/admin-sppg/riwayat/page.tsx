import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { SPPGDashboardLayout } from "@/components/admin-sppg/sppg-dashboard-layout"
import { QuickReorderButton } from "@/components/admin-sppg/quick-reorder-button"
import { prisma } from "@/lib/prisma"
import { Badge } from "@/components/ui/badge"

export default async function RiwayatPage() {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "SPPG") {
        redirect("/login")
    }

    const orders = await prisma.pesanan.findMany({
        where: { sppg_id: session.user.sppg_id || "" },
        include: {
            items: {
                include: {
                    produk: true,
                },
            },
        },
        orderBy: { created_at: "desc" },
    })

    const formatRupiah = (amount: number) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(amount)
    }

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        })
    }

    const getStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            PENDING: "bg-amber-100 text-amber-700",
            APPROVED: "bg-blue-100 text-blue-700",
            DELIVERED: "bg-emerald-100 text-emerald-700",
            CANCELLED: "bg-red-100 text-red-700",
        }
        return colors[status] || "bg-gray-100 text-gray-700"
    }

    const getStatusText = (status: string) => {
        const texts: Record<string, string> = {
            PENDING: "Menunggu Konfirmasi",
            APPROVED: "Disetujui",
            DELIVERED: "Selesai",
            CANCELLED: "Dibatalkan",
        }
        return texts[status] || status
    }

    return (
        <SPPGDashboardLayout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-navy-900">Riwayat Pesanan</h1>
                    <p className="text-gray-600">
                        Lihat semua pesanan yang pernah Anda buat
                    </p>
                </div>

                {orders.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                        <div className="max-w-md mx-auto">
                            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg
                                    className="w-10 h-10 text-gray-400"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                                    />
                                </svg>
                            </div>
                            <h3 className="text-lg font-semibold text-navy-900 mb-2">
                                Belum Ada Riwayat
                            </h3>
                            <p className="text-gray-600 mb-4">
                                Pesanan yang Anda buat akan muncul di sini
                            </p>
                            <a
                                href="/admin-sppg/pesan"
                                className="inline-block bg-emerald-500 hover:bg-emerald-600 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
                            >
                                Buat Pesanan Pertama
                            </a>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {orders.map((order) => (
                            <div
                                key={order.id}
                                className="bg-white rounded-xl shadow-lg border-2 border-gray-100 overflow-hidden"
                            >
                                <div className="bg-gradient-to-r from-emerald-50 to-blue-50 px-6 py-4 border-b">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-gray-600">
                                                {formatDate(order.created_at)}
                                            </p>
                                            <p className="text-xs text-gray-500 font-mono">
                                                ID: {order.id.slice(0, 8)}
                                            </p>
                                        </div>
                                        <Badge className={getStatusColor(order.status)}>
                                            {getStatusText(order.status)}
                                        </Badge>
                                    </div>
                                </div>

                                <div className="p-6 space-y-3">
                                    {order.items.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between py-2 border-b last:border-0"
                                        >
                                            <div className="flex-1">
                                                <p className="font-semibold text-navy-900">
                                                    {item.produk.nama_barang}
                                                </p>
                                                <p className="text-sm text-gray-600">
                                                    {item.quantity} {item.produk.satuan} × {formatRupiah(item.harga_satuan)}
                                                </p>
                                            </div>
                                            <p className="font-bold text-emerald-600">
                                                {formatRupiah(item.subtotal)}
                                            </p>
                                        </div>
                                    ))}

                                    {order.catatan && (
                                        <div className="bg-gray-50 rounded-lg p-3 mt-3">
                                            <p className="text-xs text-gray-500 mb-1">Catatan:</p>
                                            <p className="text-sm text-gray-700">{order.catatan}</p>
                                        </div>
                                    )}

                                    <div className="flex items-center justify-between pt-3 border-t mt-4">
                                        <div>
                                            <span className="font-semibold text-lg">Total</span>
                                            <span className="block font-bold text-xl text-emerald-600">
                                                {formatRupiah(order.total_harga)}
                                            </span>
                                        </div>
                                        <QuickReorderButton
                                            orderId={order.id}
                                            items={order.items.map((item) => ({
                                                produk_id: item.produk_id,
                                                quantity: item.quantity,
                                            }))}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </SPPGDashboardLayout>
    )
}
