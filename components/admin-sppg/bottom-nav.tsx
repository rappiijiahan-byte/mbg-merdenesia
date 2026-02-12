"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Home, ShoppingCart, History, User } from "lucide-react"

const menuItems = [
    {
        title: "Beranda",
        href: "/admin-sppg",
        icon: Home,
    },
    {
        title: "Pesan",
        href: "/admin-sppg/pesan",
        icon: ShoppingCart,
    },
    {
        title: "Riwayat",
        href: "/admin-sppg/riwayat",
        icon: History,
    },
    {
        title: "Profil",
        href: "/admin-sppg/profil",
        icon: User,
    },
]

export function BottomNav() {
    const pathname = usePathname()

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 md:hidden">
            <div className="flex items-center justify-around h-16">
                {menuItems.map((item) => {
                    const isActive = pathname === item.href
                    const Icon = item.icon

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex flex-col items-center justify-center gap-1 px-3 py-2 transition-colors",
                                isActive
                                    ? "text-emerald-600"
                                    : "text-gray-500"
                            )}
                        >
                            <Icon className={cn("h-6 w-6", isActive && "fill-emerald-100")} />
                            <span className="text-xs font-medium">{item.title}</span>
                        </Link>
                    )
                })}
            </div>
        </nav>
    )
}
