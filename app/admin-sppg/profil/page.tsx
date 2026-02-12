import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { SPPGLayout } from "@/components/admin-sppg/sppg-layout"

export default async function ProfilPage() {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "SPPG") {
        redirect("/login")
    }

    return (
        <SPPGLayout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-navy-900">Profil</h1>
                    <p className="text-gray-600">
                        Informasi akun dan SPPG Anda
                    </p>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6">
                    <div className="space-y-4">
                        <div>
                            <label className="text-sm text-gray-500">Nama Lengkap</label>
                            <p className="font-semibold text-navy-900">{session.user.name}</p>
                        </div>

                        <div>
                            <label className="text-sm text-gray-500">Email</label>
                            <p className="font-semibold text-navy-900">{session.user.email}</p>
                        </div>

                        <div>
                            <label className="text-sm text-gray-500">SPPG</label>
                            <p className="font-semibold text-navy-900">{session.user.sppg_name}</p>
                        </div>

                        <div>
                            <label className="text-sm text-gray-500">Role</label>
                            <p className="font-semibold text-navy-900">Admin SPPG</p>
                        </div>
                    </div>
                </div>
            </div>
        </SPPGLayout>
    )
}
