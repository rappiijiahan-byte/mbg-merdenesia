"use client"

import { useSession } from "next-auth/react"
import { signOut } from "next-auth/react"
import { LogOut, Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function MobileHeader() {
    const { data: session } = useSession()

    const handleLogout = async () => {
        await signOut({ callbackUrl: "/login" })
    }

    return (
        <header className="sticky top-0 z-40 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg">
            <div className="flex items-center justify-between px-4 py-3">
                <div>
                    <h1 className="text-lg font-bold">MBG Merdenesia</h1>
                    <p className="text-xs opacity-90">{session?.user?.sppg_name}</p>
                </div>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-white hover:bg-emerald-600">
                            <Menu className="h-6 w-6" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuLabel>
                            <div>
                                <p className="font-semibold">{session?.user?.name}</p>
                                <p className="text-xs text-gray-500">{session?.user?.email}</p>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                            <LogOut className="mr-2 h-4 w-4" />
                            Keluar
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    )
}
