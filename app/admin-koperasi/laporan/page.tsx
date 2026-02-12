import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { DashboardLayout } from "@/components/admin-koperasi/dashboard-layout"

export default async function LaporanPage() {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "KOPERASI") {
        redirect("/login")
    }

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-navy-900">Laporan</h1>
                        <p className="text-gray-600">
                            Export laporan dan analisis data
                        </p>
                    </div>
                </div>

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
                                    d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                            </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-navy-900 mb-2">
                            Fitur Laporan Segera Hadir
                        </h3>
                        <p className="text-gray-600">
                            Export Excel dan PDF akan tersedia di sini
                        </p>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    )
}
