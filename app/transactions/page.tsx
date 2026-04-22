"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import pb from "@/lib/pocketbase"
import TransactionList from "@/components/transaction-list"

export default function TransactionsPage() {
  const router = useRouter()
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    if (!pb.authStore.isValid) {
      router.replace("/login")
    } else {
      setChecked(true)
    }
  }, [router])

  if (!checked) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#1a9c8a] border-t-transparent animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center">
      {/* Mobile frame wrapper */}
      <div className="relative w-full max-w-sm min-h-screen bg-[#0a0a0a] flex flex-col overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between px-5 pt-6 pb-4 border-b border-[#2a2a2a]">
          <button
            onClick={() => router.back()}
            className="text-[#555] hover:text-[#888] transition-colors p-1"
          >
            <ArrowLeft size={24} strokeWidth={1.5} />
          </button>
          <h1 className="text-lg font-semibold text-white">Transactions</h1>
          <div className="w-6" /> {/* Spacer for centering */}
        </header>

        {/* Main content */}
        <main className="flex-1 px-5 py-6 overflow-y-auto">
          <TransactionList />
        </main>
      </div>
    </div>
  )
}
