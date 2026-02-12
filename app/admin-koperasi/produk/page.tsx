import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { DashboardLayout } from "@/components/admin-koperasi/dashboard-layout"
import { prisma } from "@/lib/prisma"
import { Badge } from "@/components/ui/badge"

export default async function ProdukPage() {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "KOPERASI") {
        redirect("/login")
    }

    const produkList = await prisma.produk.findMany({
        orderBy: { nama_barang: "asc" },
    })

    const getCategoryColor = (kategori: string) => {
        const colors: Record<string, string> = {
            SEMBAKO: "bg-blue-100 text-blue-700 border-blue-200",
            SAYUR: "bg-green-100 text-green-700 border-green-200",
            PROTEIN: "bg-red-100 text-red-700 border-red-200",
            BUMBU: "bg-amber-100 text-amber-700 border-amber-200",
        }
        return colors[kategori] || "bg-gray-100 text-gray-700 border-gray-200"
    }

    const formatRupiah = (amount: number) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(amount)
    }

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-navy-900">Produk</h1>
                        <p className="text-gray-600">
                            Kelola katalog produk dan harga
                        </p>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gradient-to-r from-slate-50 to-gray-50 border-b-2 border-gray-200">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Nama Barang
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Kategori
                                    </th>
                                    <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Satuan
                                    </th>
                                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Harga Modal
                                    </th>
                                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Harga Jual
                                    </th>
                                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Stok
                                    </th>
                                    <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Status
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {produkList.map((produk, index) => (
                                    <tr
                                        key={produk.id}
                                        className={`hover:bg-emerald-50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                                            }`}
                                    >
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-semibold text-navy-900">
                                                {produk.nama_barang}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge className={`${getCategoryColor(produk.kategori)} border font-semibold`}>
                                                {produk.kategori}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="text-sm font-medium text-gray-700 bg-gray-100 px-3 py-1 rounded-full">
                                                {produk.satuan}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <span className="text-sm font-medium text-gray-600">
                                                {formatRupiah(produk.harga_modal)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <span className="text-sm font-bold text-emerald-600">
                                                {formatRupiah(produk.harga_jual)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <span
                                                    className={`text-sm font-bold ${produk.stok_tersedia < 50
                                                            ? "text-red-600"
                                                            : "text-gray-900"
                                                        }`}
                                                >
                                                    {produk.stok_tersedia}
                                                </span>
                                                <span className="text-xs text-gray-500">
                                                    {produk.satuan}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span
                                                className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold border ${produk.is_active
                                                        ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                                                        : "bg-gray-100 text-gray-700 border-gray-200"
                                                    }`}
                                            >
                                                {produk.is_active ? "● Aktif" : "○ Nonaktif"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    )
}
