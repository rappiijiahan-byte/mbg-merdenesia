"use client"

import { useState, ChangeEvent } from "react"
import { Upload, FileSpreadsheet, Loader2, CheckCircle, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import ExcelJS from "exceljs"

interface ExcelImportProps {
    onSuccess?: () => void
}

interface ParsedOrder {
    sppg_name: string
    items: {
        product_name: string
        quantity: number
    }[]
}

export function ExcelImport({ onSuccess }: ExcelImportProps) {
    const [isProcessing, setIsProcessing] = useState(false)
    const [result, setResult] = useState<{
        success: boolean
        message: string
        orders?: number
    } | null>(null)

    const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setIsProcessing(true)
        setResult(null)

        try {
            // Read Excel file
            const buffer = await file.arrayBuffer()
            const workbook = new ExcelJS.Workbook()
            await workbook.xlsx.load(buffer)

            const worksheet = workbook.getWorksheet(1)
            if (!worksheet) {
                throw new Error("Worksheet tidak ditemukan")
            }

            // Parse data
            const orders: Record<string, ParsedOrder> = {}

            worksheet.eachRow((row, rowNumber) => {
                if (rowNumber === 1) return // Skip header

                const sppgName = row.getCell(1).value?.toString().trim()
                const productName = row.getCell(2).value?.toString().trim()
                const quantity = parseInt(row.getCell(3).value?.toString() || "0")

                if (!sppgName || !productName || !quantity) return

                if (!orders[sppgName]) {
                    orders[sppgName] = {
                        sppg_name: sppgName,
                        items: [],
                    }
                }

                orders[sppgName].items.push({
                    product_name: productName,
                    quantity,
                })
            })

            // Submit to API
            const response = await fetch("/api/pesanan/bulk-import", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    orders: Object.values(orders),
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || "Gagal import data")
            }

            setResult({
                success: true,
                message: data.message,
                orders: data.ordersCreated,
            })

            if (onSuccess) {
                onSuccess()
            }
        } catch (error) {
            console.error("Error importing Excel:", error)
            setResult({
                success: false,
                message: error instanceof Error ? error.message : "Gagal import file Excel",
            })
        } finally {
            setIsProcessing(false)
            // Reset input
            e.target.value = ""
        }
    }

    const downloadTemplate = () => {
        // Create template Excel
        const workbook = new ExcelJS.Workbook()
        const worksheet = workbook.addWorksheet("Template Pesanan")

        // Header
        worksheet.columns = [
            { header: "SPPG", key: "sppg", width: 30 },
            { header: "Produk", key: "produk", width: 30 },
            { header: "Quantity", key: "quantity", width: 15 },
        ]

        // Style header
        worksheet.getRow(1).font = { bold: true }
        worksheet.getRow(1).fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FF10B981" },
        }
        worksheet.getRow(1).font = { color: { argb: "FFFFFFFF" }, bold: true }

        // Sample data
        worksheet.addRow({
            sppg: "SPPG 001 Merden Muhammadiyah",
            produk: "Beras Premium",
            quantity: 5,
        })
        worksheet.addRow({
            sppg: "SPPG 001 Merden Muhammadiyah",
            produk: "Minyak Goreng",
            quantity: 3,
        })
        worksheet.addRow({
            sppg: "SPPG 002 Merden Sikalong",
            produk: "Gula Pasir",
            quantity: 10,
        })

        // Download
        workbook.xlsx.writeBuffer().then((buffer) => {
            const blob = new Blob([buffer], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            })
            const url = URL.createObjectURL(blob)
            const a = document.createElement("a")
            a.href = url
            a.download = "Template_Pesanan_MBG.xlsx"
            a.click()
            URL.revokeObjectURL(url)
        })
    }

    return (
        <Card className="p-6">
            <div className="space-y-4">
                <div>
                    <h3 className="text-lg font-bold text-navy-900 mb-2">
                        Import Pesanan dari Excel
                    </h3>
                    <p className="text-sm text-gray-600">
                        Upload file Excel dengan format: SPPG, Produk, Quantity
                    </p>
                </div>

                {/* Download Template */}
                <Button
                    onClick={downloadTemplate}
                    variant="outline"
                    className="w-full border-blue-500 text-blue-600 hover:bg-blue-50"
                >
                    <FileSpreadsheet className="mr-2 h-4 w-4" />
                    Download Template Excel
                </Button>

                {/* Upload File */}
                <div className="relative">
                    <input
                        type="file"
                        accept=".xlsx,.xls"
                        onChange={handleFileUpload}
                        disabled={isProcessing}
                        className="hidden"
                        id="excel-upload"
                    />
                    <label htmlFor="excel-upload">
                        <Button
                            asChild
                            disabled={isProcessing}
                            className="w-full bg-emerald-500 hover:bg-emerald-600"
                        >
                            <span className="cursor-pointer flex items-center justify-center">
                                {isProcessing ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Memproses...
                                    </>
                                ) : (
                                    <>
                                        <Upload className="mr-2 h-4 w-4" />
                                        Upload File Excel
                                    </>
                                )}
                            </span>
                        </Button>
                    </label>
                </div>

                {/* Result */}
                {result && (
                    <div
                        className={`p-4 rounded-lg border-2 ${result.success
                            ? "bg-emerald-50 border-emerald-500"
                            : "bg-red-50 border-red-500"
                            }`}
                    >
                        <div className="flex items-start gap-3">
                            {result.success ? (
                                <CheckCircle className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                            ) : (
                                <XCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                            )}
                            <div>
                                <p
                                    className={`font-semibold ${result.success ? "text-emerald-900" : "text-red-900"
                                        }`}
                                >
                                    {result.success ? "Berhasil!" : "Gagal!"}
                                </p>
                                <p
                                    className={`text-sm ${result.success ? "text-emerald-700" : "text-red-700"
                                        }`}
                                >
                                    {result.message}
                                </p>
                                {result.success && result.orders && (
                                    <p className="text-sm text-emerald-600 mt-1">
                                        {result.orders} pesanan berhasil dibuat
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Instructions */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm font-semibold text-blue-900 mb-2">
                        📋 Petunjuk:
                    </p>
                    <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
                        <li>Download template Excel terlebih dahulu</li>
                        <li>Isi data sesuai format: SPPG, Produk, Quantity</li>
                        <li>Pastikan nama SPPG dan Produk sesuai dengan database</li>
                        <li>Upload file Excel yang sudah diisi</li>
                        <li>Sistem akan otomatis membuat pesanan untuk setiap SPPG</li>
                    </ol>
                </div>
            </div>
        </Card>
    )
}
