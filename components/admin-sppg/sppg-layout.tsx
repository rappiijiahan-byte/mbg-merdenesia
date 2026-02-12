import { ReactNode } from "react"
import { MobileHeader } from "@/components/admin-sppg/mobile-header"
import { BottomNav } from "@/components/admin-sppg/bottom-nav"

export function SPPGLayout({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen bg-gray-50 pb-16 md:pb-0">
            <MobileHeader />
            <main className="container mx-auto px-4 py-6 max-w-7xl">
                {children}
            </main>
            <BottomNav />
        </div>
    )
}
