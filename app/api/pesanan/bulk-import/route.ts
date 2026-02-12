import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

interface BulkImportOrder {
    sppg_name: string
    items: {
        product_name: string
        quantity: number
    }[]
}

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions)

        if (!session || session.user.role !== "KOPERASI") {
            return NextResponse.json(
                { error: "Unauthorized - Admin Koperasi only" },
                { status: 401 }
            )
        }

        const body = await request.json()
        const { orders } = body as { orders: BulkImportOrder[] }

        if (!orders || orders.length === 0) {
            return NextResponse.json(
                { error: "No orders provided" },
                { status: 400 }
            )
        }

        let ordersCreated = 0
        const errors: string[] = []

        for (const order of orders) {
            try {
                // Find SPPG by name
                const sppg = await prisma.mitraSPPG.findFirst({
                    where: {
                        nama_sppg: {
                            contains: order.sppg_name,
                        },
                    },
                })

                if (!sppg) {
                    errors.push(`SPPG tidak ditemukan: ${order.sppg_name}`)
                    continue
                }

                // Process items
                let totalHarga = 0
                const orderItems = []

                for (const item of order.items) {
                    const produk = await prisma.produk.findFirst({
                        where: {
                            nama_barang: {
                                contains: item.product_name,
                            },
                            is_active: true,
                        },
                    })

                    if (!produk) {
                        errors.push(
                            `Produk tidak ditemukan untuk ${order.sppg_name}: ${item.product_name}`
                        )
                        continue
                    }

                    const subtotal = produk.harga_jual * item.quantity
                    totalHarga += subtotal

                    orderItems.push({
                        produk_id: produk.id,
                        quantity: item.quantity,
                        harga_satuan: produk.harga_jual,
                        subtotal: subtotal,
                    })
                }

                if (orderItems.length === 0) {
                    errors.push(`Tidak ada item valid untuk ${order.sppg_name}`)
                    continue
                }

                // Create order
                await prisma.pesanan.create({
                    data: {
                        sppg_id: sppg.id,
                        total_harga: totalHarga,
                        status: "PENDING",
                        catatan: "Import dari Excel",
                        items: {
                            create: orderItems,
                        },
                    },
                })

                ordersCreated++
            } catch (error) {
                console.error(`Error creating order for ${order.sppg_name}:`, error)
                errors.push(`Gagal membuat pesanan untuk ${order.sppg_name}`)
            }
        }

        return NextResponse.json({
            success: true,
            message: `Berhasil import ${ordersCreated} pesanan${errors.length > 0 ? ` dengan ${errors.length} error` : ""
                }`,
            ordersCreated,
            errors: errors.length > 0 ? errors : undefined,
        })
    } catch (error) {
        console.error("Error bulk import:", error)
        return NextResponse.json(
            { error: "Gagal import pesanan" },
            { status: 500 }
        )
    }
}
