import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { SPPGDashboardLayout } from "@/components/admin-sppg/sppg-dashboard-layout"
import { OrderModeSwitcher } from "@/components/admin-sppg/order-mode-switcher"
import { prisma } from "@/lib/prisma"

export default async function PesanPage() {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "SPPG") {
        redirect("/login")
    }

    const products = await prisma.produk.findMany({
        where: { is_active: true },
        orderBy: { nama_barang: "asc" },
    })

    return (
        <SPPGDashboardLayout>
            <div className="space-y-4">
                <div>
                    <h1 className="text-2xl font-bold text-navy-900">Buat Pesanan</h1>
                    <p className="text-gray-600">
                        Pilih mode pemesanan yang sesuai dengan kebutuhan Anda
                    </p>
                </div>

                <OrderModeSwitcher products={products} />
            </div>
        </SPPGDashboardLayout>
    )
}
