"use client"

import { useState } from "react"
import { Produk } from "@prisma/client"
import { Zap, Grid3x3 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProductCatalog } from "./product-catalog"
import { BulkOrderMode } from "./bulk-order-mode"

interface OrderModeSwitcherProps {
    products: Produk[]
}

export function OrderModeSwitcher({ products }: OrderModeSwitcherProps) {
    const [mode, setMode] = useState<"catalog" | "bulk">("catalog")

    return (
        <div className="space-y-4">
            {/* Mode Switcher */}
            <div className="flex gap-3">
                <Button
                    variant={mode === "catalog" ? "default" : "outline"}
                    onClick={() => setMode("catalog")}
                    className={`flex-1 h-14 ${mode === "catalog"
                            ? "bg-emerald-500 hover:bg-emerald-600"
                            : ""
                        }`}
                >
                    <Grid3x3 className="mr-2 h-5 w-5" />
                    Mode Katalog
                </Button>
                <Button
                    variant={mode === "bulk" ? "default" : "outline"}
                    onClick={() => setMode("bulk")}
                    className={`flex-1 h-14 ${mode === "bulk"
                            ? "bg-purple-500 hover:bg-purple-600"
                            : ""
                        }`}
                >
                    <Zap className="mr-2 h-5 w-5" />
                    Bulk Order Mode
                </Button>
            </div>

            {/* Render Mode */}
            {mode === "catalog" ? (
                <ProductCatalog products={products} />
            ) : (
                <BulkOrderMode products={products} />
            )}
        </div>
    )
}
