import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { DashboardLayout } from "@/components/admin-koperasi/dashboard-layout"
import { prisma } from "@/lib/prisma"
import { TrendingUp, Users, Package, ShoppingCart } from "lucide-react"

export default async function AdminKoperasiPage() {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "KOPERASI") {
        redirect("/login")
    }

    // Fetch statistics with real data
    const [totalSPPG, totalProduk, allOrders] = await Promise.all([
        prisma.mitraSPPG.count({ where: { is_active: true } }),
        prisma.produk.count({ where: { is_active: true } }),
        prisma.pesanan.findMany({
            select: {
                total_harga: true,
                status: true,
            },
        }),
    ])

    const totalPesanan = allOrders.length
    const pesananPending = allOrders.filter((o) => o.status === "PENDING").length
    const totalModal = allOrders
        .filter((o) => o.status !== "CANCELLED")
        .reduce((sum, o) => sum + o.total_harga, 0)

    const formatRupiah = (amount: number) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(amount)
    }

    const stats = [
        {
            title: "Total Modal Berjalan",
            value: formatRupiah(totalModal),
            subtitle: `${totalPesanan} Pesanan Total`,
            icon: TrendingUp,
            gradient: "from-emerald-500 to-emerald-600",
        },
        {
            title: "SPPG Aktif",
            value: totalSPPG.toString(),
            subtitle: "Mitra Partner",
            icon: Users,
            gradient: "from-blue-500 to-blue-600",
        },
        {
            title: "Produk Tersedia",
            value: totalProduk.toString(),
            subtitle: "Item Katalog",
            icon: Package,
            gradient: "from-purple-500 to-purple-600",
        },
        {
            title: "Pesanan Pending",
            value: pesananPending.toString(),
            subtitle: "Menunggu Konfirmasi",
            icon: ShoppingCart,
            gradient: "from-amber-500 to-amber-600",
        },
    ]

    // Get recent orders
    const recentOrders = await prisma.pesanan.findMany({
        take: 5,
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

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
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
                {/* Welcome Section */}
                <div>
                    <h1 className="text-2xl font-bold text-navy-900">
                        Selamat Datang, {session.user.name}!
                    </h1>
                    <p className="text-gray-600">
                        Berikut adalah ringkasan sistem logistik MBG Merdenesia hari ini.
                    </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {stats.map((stat, index) => {
                        const Icon = stat.icon
                        return (
                            <div
                                key={index}
                                className={`bg-gradient-to-br ${stat.gradient} rounded-xl p-6 text-white shadow-lg transition-transform hover:scale-105`}
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-sm font-semibold opacity-90">
                                        {stat.title}
                                    </h3>
                                    <Icon className="h-8 w-8 opacity-75" />
                                </div>
                                <p className="text-3xl font-bold mb-1">{stat.value}</p>
                                <p className="text-sm opacity-75">{stat.subtitle}</p>
                            </div>
                        )
                    })}
                </div>

                {/* Recent Orders Section */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-navy-900">
                            Pesanan Terbaru
                        </h2>
                        {recentOrders.length > 0 && (
                            <a
                                href="/admin-koperasi/pesanan"
                                className="text-sm text-emerald-600 hover:text-emerald-700 font-semibold"
                            >
                                Lihat Semua →
                            </a>
                        )}
                    </div>

                    {recentOrders.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            <ShoppingCart className="h-12 w-12 mx-auto mb-3 opacity-50" />
                            <p>Belum ada pesanan</p>
                            <p className="text-sm">Pesanan dari SPPG akan muncul di sini</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {recentOrders.map((order) => (
                                <div
                                    key={order.id}
                                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                                >
                                    <div className="flex-1">
                                        <p className="font-semibold text-navy-900">
                                            {order.sppg.nama_sppg}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            {order.items.length} item • {formatDate(order.created_at)}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-right">
                                            <p className="font-bold text-emerald-600">
                                                {formatRupiah(order.total_harga)}
                                            </p>
                                        </div>
                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                                                order.status
                                            )}`}
                                        >
                                            {order.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    )
}
