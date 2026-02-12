export type UserRole = 'KOPERASI' | 'SPPG';

export type OrderStatus =
    | 'DRAFT'
    | 'PENDING'
    | 'KONFIRMASI'
    | 'DIKIRIM'
    | 'SELESAI'
    | 'DIBATALKAN';

export type KategoriProduk = 'SEMBAKO' | 'SAYUR' | 'PROTEIN' | 'BUMBU';

// Prisma types are auto-generated, we just export them
export type {
    User,
    MitraSPPG,
    Produk,
    Pesanan,
    PesananItem,
    KomentarPesanan
} from '@prisma/client';

// Form types
export interface OrderFormData {
    sppg_id: string;
    items: CartItem[];
    catatan?: string;
}

export interface CartItem {
    produk_id: string;
    nama_barang: string;
    qty: number;
    satuan: string;
    harga_satuan: number;
    subtotal: number;
}

// Extended types for joins
export interface PesananWithSPPG extends Pesanan {
    sppg: MitraSPPG;
}

export interface PesananWithItems extends Pesanan {
    items: PesananItem[];
    sppg: MitraSPPG;
}

// Import Prisma types
import type { User, MitraSPPG, Produk, Pesanan, PesananItem, KomentarPesanan } from '@prisma/client';
