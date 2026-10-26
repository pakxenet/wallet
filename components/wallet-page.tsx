"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import pb from "@/lib/pocketbase"
import { getTokenBalance } from "@/lib/balance"
import WalletHeader from "@/components/wallet-header"
import WalletBalance from "@/components/wallet-balance"
import WalletActions from "@/components/wallet-actions"
import WalletBottomBar from "@/components/wallet-bottom-bar"

export default function WalletPage() {
  const router = useRouter()
  const [balanceVisible, setBalanceVisible] = useState(true)
  const [balance, setBalance] = useState("0.0000")
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    if (!pb.authStore.isValid) {
      router.replace("/login")
    } else {
      setChecked(true)
      // Fetch balance for PakXe Network (chainId: 3773) PUSD token
      getTokenBalance(3773, "0x20c0000000000000000000000000000000000000").then(setBalance)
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
        <WalletHeader />

        {/* Main content — fills space */}
        <main className="flex-1 flex flex-col items-center justify-center pb-28 px-6 gap-8">
          <WalletBalance visible={balanceVisible} onToggle={() => setBalanceVisible((v) => !v)} balance={balance} />
          <WalletActions />
        </main>

        {/* Bottom action bar */}
        <WalletBottomBar />
      </div>
    </div>
  )
}
