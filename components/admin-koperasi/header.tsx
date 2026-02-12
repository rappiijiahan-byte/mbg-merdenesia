"use client"

import { useSession } from "next-auth/react"
import { Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

export function Header() {
    const { data: session } = useSession()

    const getInitials = (name: string) => {
        return name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2)
    }

    return (
        <header className="flex h-16 items-center justify-between border-b bg-white px-6">
            <div>
                <h2 className="text-xl font-semibold text-navy-900">
                    Dashboard Admin Koperasi
                </h2>
                <p className="text-sm text-gray-500">
                    {new Date().toLocaleDateString("id-ID", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                    })}
                </p>
            </div>

            <div className="flex items-center gap-4">
                {/* Notifications */}
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5" />
                    <Badge className="absolute -right-1 -top-1 h-5 w-5 rounded-full p-0 text-xs bg-red-500">
                        3
                    </Badge>
                </Button>

                {/* User Profile */}
                <div className="flex items-center gap-3">
                    <div className="text-right">
                        <p className="text-sm font-medium text-navy-900">
                            {session?.user?.name || "Admin"}
                        </p>
                        <p className="text-xs text-gray-500">
                            {session?.user?.email || ""}
                        </p>
                    </div>
                    <Avatar className="h-10 w-10 bg-gradient-to-br from-emerald-500 to-emerald-600">
                        <AvatarFallback className="bg-transparent text-white font-semibold">
                            {session?.user?.name ? getInitials(session.user.name) : "AK"}
                        </AvatarFallback>
                    </Avatar>
                </div>
            </div>
        </header>
    )
}
