"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import {
    LayoutDashboard,
    Users,
    Package,
    ShoppingCart,
    FileText,
    LogOut,
    ChevronLeft,
    ChevronRight
} from "lucide-react"
import { signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

const menuItems = [
    {
        title: "Dashboard",
        href: "/admin-koperasi",
        icon: LayoutDashboard,
    },
    {
        title: "Mitra SPPG",
        href: "/admin-koperasi/sppg",
        icon: Users,
    },
    {
        title: "Produk",
        href: "/admin-koperasi/produk",
        icon: Package,
    },
    {
        title: "Pesanan",
        href: "/admin-koperasi/pesanan",
        icon: ShoppingCart,
    },
    {
        title: "Laporan",
        href: "/admin-koperasi/laporan",
        icon: FileText,
    },
]

interface SidebarProps {
    isCollapsed: boolean
    onToggle: () => void
}

export function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
    const pathname = usePathname()

    const handleLogout = async () => {
        await signOut({ callbackUrl: "/login" })
    }

    return (
        <div
            className={cn(
                "flex h-full flex-col bg-gradient-to-b from-slate-800 to-slate-900 text-white shadow-xl transition-all duration-300",
                isCollapsed ? "w-20" : "w-64"
            )}
        >
            {/* Logo & Toggle */}
            <div className="flex h-16 items-center justify-between border-b border-slate-700 px-4">
                {!isCollapsed && (
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-lg">
                            <svg
                                className="w-6 h-6 text-white"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                                />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-sm font-bold text-white">MBG Merdenesia</h1>
                            <p className="text-xs text-emerald-400 font-medium">Admin Koperasi</p>
                        </div>
                    </div>
                )}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={onToggle}
                    className="text-white hover:bg-slate-700 ml-auto"
                >
                    {isCollapsed ? (
                        <ChevronRight className="h-5 w-5" />
                    ) : (
                        <ChevronLeft className="h-5 w-5" />
                    )}
                </Button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 px-3 py-4">
                {menuItems.map((item) => {
                    const isActive = pathname === item.href
                    const Icon = item.icon

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition-all",
                                isActive
                                    ? "bg-emerald-500 text-white shadow-lg"
                                    : "text-white hover:bg-slate-700 hover:text-white",
                                isCollapsed && "justify-center"
                            )}
                            title={isCollapsed ? item.title : undefined}
                        >
                            <Icon className="h-5 w-5 flex-shrink-0" />
                            {!isCollapsed && <span>{item.title}</span>}
                        </Link>
                    )
                })}
            </nav>

            <Separator className="bg-slate-700" />

            {/* Logout */}
            <div className="p-3">
                <Button
                    onClick={handleLogout}
                    variant="ghost"
                    className={cn(
                        "w-full gap-3 px-3 py-3 text-sm font-semibold text-white hover:bg-red-600 hover:text-white transition-all",
                        isCollapsed ? "justify-center" : "justify-start"
                    )}
                    title={isCollapsed ? "Keluar" : undefined}
                >
                    <LogOut className="h-5 w-5 flex-shrink-0" />
                    {!isCollapsed && <span>Keluar</span>}
                </Button>
            </div>
        </div>
    )
}
