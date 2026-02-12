import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { DashboardLayout } from "@/components/admin-koperasi/dashboard-layout"
import { OrderStatusUpdater } from "@/components/admin-koperasi/order-status-updater"
import { ExcelImport } from "@/components/admin-koperasi/excel-import"
import { prisma } from "@/lib/prisma"
import { Badge } from "@/components/ui/badge"

export default async function PesananPage() {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "KOPERASI") {
        redirect("/login")
    }

    const orders = await prisma.pesanan.findMany({
        include: {
            sppg: true,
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
            month: "short",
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

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-navy-900">Pesanan</h1>
                        <p className="text-gray-600">
                            Kelola semua pesanan dari SPPG
                        </p>
                    </div>
                </div>

                {/* Excel Import */}
                <ExcelImport />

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
                                        d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                                    />
                                </svg>
                            </div>
                            <h3 className="text-lg font-semibold text-navy-900 mb-2">
                                Belum Ada Pesanan
                            </h3>
                            <p className="text-gray-600">
                                Pesanan dari SPPG akan muncul di halaman ini
                            </p>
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
                                            <h3 className="font-bold text-navy-900 text-lg">
                                                {order.sppg.nama_sppg}
                                            </h3>
                                            <p className="text-sm text-gray-600">
                                                {formatDate(order.created_at)} • Admin: {order.sppg.admin_name}
                                            </p>
                                            <p className="text-xs text-gray-500 font-mono mt-1">
                                                ID: {order.id.slice(0, 13)}
                                            </p>
                                        </div>
                                        <OrderStatusUpdater
                                            orderId={order.id}
                                            currentStatus={order.status}
                                        />
                                    </div>
                                </div>

                                <div className="p-6">
                                    <div className="space-y-3 mb-4">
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
                                    </div>

                                    {order.catatan && (
                                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                                            <p className="text-xs text-blue-600 font-semibold mb-1">
                                                Catatan dari SPPG:
                                            </p>
                                            <p className="text-sm text-blue-900">{order.catatan}</p>
                                        </div>
                                    )}

                                    <div className="flex items-center justify-between pt-4 border-t">
                                        <span className="font-semibold text-lg">Total Pesanan</span>
                                        <span className="font-bold text-2xl text-emerald-600">
                                            {formatRupiah(order.total_harga)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    )
}
