import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { DashboardLayout } from "@/components/admin-koperasi/dashboard-layout"
import { prisma } from "@/lib/prisma"

export default async function SPPGPage() {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "KOPERASI") {
        redirect("/login")
    }

    const sppgList = await prisma.mitraSPPG.findMany({
        include: {
            _count: {
                select: { pesanan: true },
            },
        },
        orderBy: { nama_sppg: "asc" },
    })

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-navy-900">Mitra SPPG</h1>
                        <p className="text-gray-600">
                            Kelola mitra SPPG dan informasi kontak
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {sppgList.map((sppg) => (
                        <div
                            key={sppg.id}
                            className="bg-white rounded-xl shadow-lg border-2 border-gray-100 hover:border-emerald-500 transition-all overflow-hidden"
                        >
                            <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-4">
                                <h3 className="text-lg font-bold text-white">
                                    {sppg.nama_sppg}
                                </h3>
                                <p className="text-emerald-100 text-sm">
                                    {sppg._count.pesanan} pesanan
                                </p>
                            </div>

                            <div className="p-6 space-y-4">
                                <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase mb-1">
                                        Alamat
                                    </p>
                                    <p className="text-sm text-gray-900">
                                        {sppg.alamat}
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs font-semibold text-gray-500 uppercase mb-1">
                                            Admin
                                        </p>
                                        <p className="text-sm font-medium text-navy-900">
                                            {sppg.admin_name}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-gray-500 uppercase mb-1">
                                            WhatsApp
                                        </p>
                                        <p className="text-sm font-medium text-emerald-600">
                                            {sppg.whatsapp}
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase mb-1">
                                        Email
                                    </p>
                                    <p className="text-sm text-gray-700">
                                        {sppg.email}
                                    </p>
                                </div>

                                <div className="pt-4 border-t flex items-center justify-between">
                                    <span
                                        className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold border ${sppg.is_active
                                                ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                                                : "bg-gray-100 text-gray-700 border-gray-200"
                                            }`}
                                    >
                                        {sppg.is_active ? "● Aktif" : "○ Nonaktif"}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </DashboardLayout>
    )
}
