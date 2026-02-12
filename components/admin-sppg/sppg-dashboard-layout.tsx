"use client"

import { SessionProvider } from "next-auth/react"
import { useState, useEffect } from "react"
import { SPPGSidebar } from "./sppg-sidebar"
import { Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface SPPGDashboardLayoutProps {
    children: React.ReactNode
}

export function SPPGDashboardLayout({ children }: SPPGDashboardLayoutProps) {
    const [isCollapsed, setIsCollapsed] = useState(false)
    const [isMobileOpen, setIsMobileOpen] = useState(false)

    // Load collapsed state from localStorage
    useEffect(() => {
        const saved = localStorage.getItem("sppg-sidebar-collapsed")
        if (saved !== null) {
            setIsCollapsed(saved === "true")
        }
    }, [])

    // Save collapsed state to localStorage
    const handleToggle = () => {
        const newState = !isCollapsed
        setIsCollapsed(newState)
        localStorage.setItem("sppg-sidebar-collapsed", newState.toString())
    }

    return (
        <SessionProvider>
            <div className="flex h-screen overflow-hidden bg-gray-50">
                {/* Mobile Hamburger Button */}
                <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center">
                            <svg
                                className="w-5 h-5 text-white"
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
                        <span className="font-bold text-navy-900">MBG Merdenesia</span>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setIsMobileOpen(!isMobileOpen)}
                    >
                        {isMobileOpen ? (
                            <X className="h-6 w-6" />
                        ) : (
                            <Menu className="h-6 w-6" />
                        )}
                    </Button>
                </div>

                {/* Mobile Overlay */}
                {isMobileOpen && (
                    <div
                        className="lg:hidden fixed inset-0 bg-black/50 z-40"
                        onClick={() => setIsMobileOpen(false)}
                    />
                )}

                {/* Sidebar - Desktop (Collapsed) */}
                <div className="hidden lg:block">
                    <SPPGSidebar isCollapsed={isCollapsed} onToggle={handleToggle} />
                </div>

                {/* Sidebar - Mobile (Slide-in) */}
                <div
                    className={`lg:hidden fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 ${isMobileOpen ? "translate-x-0" : "-translate-x-full"
                        }`}
                >
                    <SPPGSidebar isCollapsed={false} onToggle={() => setIsMobileOpen(false)} />
                </div>

                {/* Main Content */}
                <div className="flex-1 flex flex-col overflow-hidden">
                    {/* Content Area */}
                    <main className="flex-1 overflow-y-auto">
                        <div className="container mx-auto px-6 py-8 max-w-7xl lg:mt-0 mt-16">
                            {children}
                        </div>
                    </main>
                </div>
            </div>
        </SessionProvider>
    )
}
