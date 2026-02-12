import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    console.log('🌱 Starting database seed...')

    // Create SPPG partners
    const sppg001 = await prisma.mitraSPPG.upsert({
        where: { email: 'sppg001@merden.com' },
        update: {},
        create: {
            nama_sppg: 'SPPG 001 Merden Muhammadiyah',
            alamat: 'Dusun Merden Muhammadiyah',
            admin_name: 'Admin SPPG 001',
            no_whatsapp: '081234567890',
            email: 'sppg001@merden.com',
            is_active: true,
        },
    })

    const sppg002 = await prisma.mitraSPPG.upsert({
        where: { email: 'sppg002@merden.com' },
        update: {},
        create: {
            nama_sppg: 'SPPG 002 Merden Sikalong',
            alamat: 'Dusun Merden Sikalong',
            admin_name: 'Admin SPPG 002',
            no_whatsapp: '081234567891',
            email: 'sppg002@merden.com',
            is_active: true,
        },
    })

    const sppg003 = await prisma.mitraSPPG.upsert({
        where: { email: 'sppg003@merden.com' },
        update: {},
        create: {
            nama_sppg: 'SPPG 003 Merden Karangkajen',
            alamat: 'Dusun Merden Karangkajen',
            admin_name: 'Admin SPPG 003',
            no_whatsapp: '081234567892',
            email: 'sppg003@merden.com',
            is_active: true,
        },
    })

    console.log('✅ Created 3 SPPG partners')

    // Create users
    const hashedPassword = await bcrypt.hash('password123', 10)

    await prisma.user.upsert({
        where: { email: 'admin@koperasi.com' },
        update: {},
        create: {
            email: 'admin@koperasi.com',
            password: hashedPassword,
            role: 'KOPERASI',
            full_name: 'Admin Koperasi',
            phone: '081234567899',
            is_active: true,
        },
    })

    await prisma.user.upsert({
        where: { email: 'sppg001@merden.com' },
        update: {},
        create: {
            email: 'sppg001@merden.com',
            password: hashedPassword,
            role: 'SPPG',
            sppg_id: sppg001.id,
            full_name: 'Admin SPPG 001',
            phone: '081234567890',
            is_active: true,
        },
    })

    await prisma.user.upsert({
        where: { email: 'sppg002@merden.com' },
        update: {},
        create: {
            email: 'sppg002@merden.com',
            password: hashedPassword,
            role: 'SPPG',
            sppg_id: sppg002.id,
            full_name: 'Admin SPPG 002',
            phone: '081234567891',
            is_active: true,
        },
    })

    await prisma.user.upsert({
        where: { email: 'sppg003@merden.com' },
        update: {},
        create: {
            email: 'sppg003@merden.com',
            password: hashedPassword,
            role: 'SPPG',
            sppg_id: sppg003.id,
            full_name: 'Admin SPPG 003',
            phone: '081234567892',
            is_active: true,
        },
    })

    console.log('✅ Created 4 users (1 Koperasi, 3 SPPG)')
    console.log('   Default password: password123')

    // Create products
    const products = [
        {
            nama_barang: 'Beras Ramos Premium',
            kategori: 'SEMBAKO',
            satuan: 'Kg',
            harga_modal: 12000,
            harga_jual: 15000,
            stok_tersedia: 500,
            initial_stock: 500,
        },
        {
            nama_barang: 'Minyak Goreng Bimoli',
            kategori: 'SEMBAKO',
            satuan: 'Liter',
            harga_modal: 15000,
            harga_jual: 18000,
            stok_tersedia: 300,
            initial_stock: 300,
        },
        {
            nama_barang: 'Gula Pasir',
            kategori: 'SEMBAKO',
            satuan: 'Kg',
            harga_modal: 13000,
            harga_jual: 16000,
            stok_tersedia: 400,
            initial_stock: 400,
        },
        {
            nama_barang: 'Telur Ayam',
            kategori: 'PROTEIN',
            satuan: 'Kg',
            harga_modal: 22000,
            harga_jual: 25000,
            stok_tersedia: 200,
            initial_stock: 200,
        },
        {
            nama_barang: 'Daging Ayam',
            kategori: 'PROTEIN',
            satuan: 'Kg',
            harga_modal: 35000,
            harga_jual: 40000,
            stok_tersedia: 150,
            initial_stock: 150,
        },
        {
            nama_barang: 'Cabai Merah',
            kategori: 'SAYUR',
            satuan: 'Kg',
            harga_modal: 30000,
            harga_jual: 35000,
            stok_tersedia: 100,
            initial_stock: 100,
        },
        {
            nama_barang: 'Bawang Merah',
            kategori: 'BUMBU',
            satuan: 'Kg',
            harga_modal: 25000,
            harga_jual: 30000,
            stok_tersedia: 150,
            initial_stock: 150,
        },
        {
            nama_barang: 'Bawang Putih',
            kategori: 'BUMBU',
            satuan: 'Kg',
            harga_modal: 28000,
            harga_jual: 33000,
            stok_tersedia: 150,
            initial_stock: 150,
        },
    ]

    for (const product of products) {
        await prisma.produk.create({
            data: product,
        })
    }

    console.log('✅ Created 8 products')
    console.log('')
    console.log('🎉 Database seeded successfully!')
    console.log('')
    console.log('📝 Login credentials:')
    console.log('   Admin Koperasi: admin@koperasi.com / password123')
    console.log('   Admin SPPG 001: sppg001@merden.com / password123')
    console.log('   Admin SPPG 002: sppg002@merden.com / password123')
    console.log('   Admin SPPG 003: sppg003@merden.com / password123')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
