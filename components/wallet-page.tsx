"use client"

import { useState } from "react"
import WalletHeader from "@/components/wallet-header"
import WalletBalance from "@/components/wallet-balance"
import WalletActions from "@/components/wallet-actions"
import WalletBottomBar from "@/components/wallet-bottom-bar"

export default function WalletPage() {
  const [balanceVisible, setBalanceVisible] = useState(true)

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center">
      {/* Mobile frame wrapper */}
      <div className="relative w-full max-w-sm min-h-screen bg-[#0a0a0a] flex flex-col overflow-hidden">
        {/* Header */}
        <WalletHeader />

        {/* Main content — fills space */}
        <main className="flex-1 flex flex-col items-center justify-center pb-28 px-6 gap-8">
          <WalletBalance visible={balanceVisible} onToggle={() => setBalanceVisible((v) => !v)} />
          <WalletActions />
        </main>

        {/* Bottom action bar */}
        <WalletBottomBar />
      </div>
    </div>
  )
}
