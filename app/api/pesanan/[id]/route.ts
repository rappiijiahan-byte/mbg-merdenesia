import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function PATCH(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)

        if (!session || session.user.role !== "KOPERASI") {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            )
        }

        const body = await request.json()
        const { status } = body

        if (!status || !["PENDING", "APPROVED", "DELIVERED", "CANCELLED"].includes(status)) {
            return NextResponse.json(
                { error: "Status tidak valid" },
                { status: 400 }
            )
        }

        const pesanan = await prisma.pesanan.update({
            where: { id: params.id },
            data: { status },
            include: {
                sppg: true,
                items: {
                    include: {
                        produk: true,
                    },
                },
            },
        })

        return NextResponse.json({
            success: true,
            pesanan,
            message: "Status pesanan berhasil diupdate",
        })
    } catch (error) {
        console.error("Error updating order status:", error)
        return NextResponse.json(
            { error: "Gagal mengupdate status pesanan" },
            { status: 500 }
        )
    }
}
