import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { SPPGDashboardLayout } from "@/components/admin-sppg/sppg-dashboard-layout"
import { prisma } from "@/lib/prisma"
import { ShoppingCart, Package, TrendingUp } from "lucide-react"

export default async function AdminSPPGPage() {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "SPPG") {
        redirect("/login")
    }

    // Fetch SPPG statistics with real data
    const [allOrders, totalProduk] = await Promise.all([
        prisma.pesanan.findMany({
            where: { sppg_id: session.user.sppg_id || "" },
            select: {
                total_harga: true,
                created_at: true,
            },
        }),
        prisma.produk.count({ where: { is_active: true } }),
    ])

    const totalPesanan = allOrders.length

    // Calculate this month's orders
    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const ordersThisMonth = allOrders.filter(
        (o) => new Date(o.created_at) >= firstDayOfMonth
    )
    const totalThisMonth = ordersThisMonth.reduce(
        (sum, o) => sum + o.total_harga,
        0
    )

    const formatRupiah = (amount: number) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(amount)
    }

    const stats = [
        {
            title: "Pesanan Bulan Ini",
            value: ordersThisMonth.length.toString(),
            subtitle: `Total ${formatRupiah(totalThisMonth)}`,
            icon: ShoppingCart,
            gradient: "from-emerald-500 to-emerald-600",
        },
        {
            title: "Total Pesanan",
            value: totalPesanan.toString(),
            subtitle: "Semua Waktu",
            icon: TrendingUp,
            gradient: "from-blue-500 to-blue-600",
        },
        {
            title: "Produk Tersedia",
            value: totalProduk.toString(),
            subtitle: "Item Katalog",
            icon: Package,
            gradient: "from-purple-500 to-purple-600",
        },
    ]

    return (
        <SPPGDashboardLayout>
            <div className="space-y-6">
                {/* Welcome Section */}
                <div>
                    <h1 className="text-2xl font-bold text-navy-900">
                        Selamat Datang!
                    </h1>
                    <p className="text-gray-600">
                        Buat pesanan baru atau lihat riwayat pesanan Anda
                    </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {stats.map((stat, index) => {
                        const Icon = stat.icon
                        return (
                            <div
                                key={index}
                                className={`bg-gradient-to-br ${stat.gradient} rounded-xl p-5 text-white shadow-lg`}
                            >
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="text-sm font-semibold opacity-90">
                                        {stat.title}
                                    </h3>
                                    <Icon className="h-7 w-7 opacity-75" />
                                </div>
                                <p className="text-2xl font-bold mb-1">{stat.value}</p>
                                <p className="text-xs opacity-75">{stat.subtitle}</p>
                            </div>
                        )
                    })}
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <a
                        href="/admin-sppg/pesan"
                        className="bg-white rounded-xl shadow-lg p-6 border-2 border-gray-100 hover:border-emerald-500 transition-all group"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center group-hover:bg-emerald-500 transition-colors">
                                <ShoppingCart className="h-6 w-6 text-emerald-600 group-hover:text-white" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-navy-900 text-lg">
                                    Buat Pesanan Baru
                                </h3>
                                <p className="text-sm text-gray-600">
                                    Pesan produk dari katalog
                                </p>
                            </div>
                        </div>
                    </a>

                    <a
                        href="/admin-sppg/riwayat"
                        className="bg-white rounded-xl shadow-lg p-6 border-2 border-gray-100 hover:border-blue-500 transition-all group"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-500 transition-colors">
                                <TrendingUp className="h-6 w-6 text-blue-600 group-hover:text-white" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-navy-900 text-lg">
                                    Lihat Riwayat
                                </h3>
                                <p className="text-sm text-gray-600">
                                    Cek status pesanan Anda
                                </p>
                            </div>
                        </div>
                    </a>
                </div>

                {/* Success Info */}
                {totalPesanan > 0 && (
                    <div className="bg-gradient-to-r from-emerald-50 to-blue-50 border border-emerald-200 rounded-xl p-6">
                        <h3 className="font-semibold text-emerald-900 mb-2">
                            🎉 Sistem Berjalan Sempurna!
                        </h3>
                        <p className="text-emerald-700 text-sm">
                            Anda telah membuat <strong>{totalPesanan} pesanan</strong> dengan total nilai{" "}
                            <strong>{formatRupiah(allOrders.reduce((sum, o) => sum + o.total_harga, 0))}</strong>.
                            Terima kasih atas kepercayaan Anda!
                        </p>
                    </div>
                )}
            </div>
        </SPPGDashboardLayout>
    )
}

