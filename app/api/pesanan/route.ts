import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions)

        if (!session || session.user.role !== "SPPG") {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            )
        }

        const body = await request.json()
        const { items, catatan } = body

        if (!items || items.length === 0) {
            return NextResponse.json(
                { error: "Keranjang kosong" },
                { status: 400 }
            )
        }

        // Calculate total
        let totalHarga = 0
        const orderItems = []

        for (const item of items) {
            const produk = await prisma.produk.findUnique({
                where: { id: item.produk_id },
            })

            if (!produk) {
                return NextResponse.json(
                    { error: `Produk ${item.produk_id} tidak ditemukan` },
                    { status: 400 }
                )
            }

            const subtotal = produk.harga_jual * item.quantity
            totalHarga += subtotal

            orderItems.push({
                produk_id: item.produk_id,
                quantity: item.quantity,
                harga_satuan: produk.harga_jual,
                subtotal: subtotal,
            })
        }

        // Create order with items
        const pesanan = await prisma.pesanan.create({
            data: {
                sppg_id: session.user.sppg_id!,
                total_harga: totalHarga,
                status: "PENDING",
                catatan: catatan || null,
                items: {
                    create: orderItems,
                },
            },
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
            message: "Pesanan berhasil dibuat",
        })
    } catch (error) {
        console.error("Error creating order:", error)
        return NextResponse.json(
            { error: "Gagal membuat pesanan" },
            { status: 500 }
        )
    }
}
