"use client"

import { Eye, EyeOff, ChevronRight, ArrowLeftRight } from "lucide-react"
import { useRouter } from "next/navigation"

interface WalletBalanceProps {
  visible: boolean
  onToggle: () => void
  balance: string
}

export default function WalletBalance({ visible, onToggle, balance }: WalletBalanceProps) {
  const router = useRouter()
  const currency = "PUSD"
  const parts = balance.split(".")
  const integer = parts[0]
  const decimal = parts[1] || "0000"

  return (
    <div className="flex flex-col items-center gap-7 w-full">
      {/* Label */}
      <div className="flex items-center gap-2 text-[#555]">
        <span className="text-sm font-light tracking-wide">Total Wallet Balance</span>
        <button
          onClick={onToggle}
          aria-label={visible ? "Hide balance" : "Show balance"}
          className="text-[#555] hover:text-[#888] transition-colors"
        >
          {visible ? <Eye size={18} strokeWidth={1.5} /> : <EyeOff size={18} strokeWidth={1.5} />}
        </button>
      </div>

      {/* Balance amount */}
      <div className="flex items-baseline gap-1 select-none">
        {visible ? (
          <>
            <span className="text-[#aaa] text-3xl font-light">$</span>
            <span className="text-white font-semibold leading-none" style={{ fontSize: "clamp(3rem, 15vw, 5rem)" }}>
              {integer}
            </span>
            <span className="text-[#aaa] text-3xl font-light">.{decimal}</span>
          </>
        ) : (
          <span className="text-[#444] font-semibold tracking-widest" style={{ fontSize: "clamp(2.5rem, 12vw, 4rem)" }}>
            ••••••
          </span>
        )}
      </div>

      {/* Currency tag */}
      <div className="flex items-center gap-1.5 text-[#666] text-xs tracking-widest uppercase font-medium">
        <span className="w-1.5 h-1.5 rounded-full bg-[#5ec9b0]" />
        {currency} · PaySo Network
      </div>

      {/* Portfolio pill button */}
      <button onClick={() => router.push("/portfolio")} className="flex items-center gap-3 bg-[#1a1a1a] hover:bg-[#222] border border-[#2a2a2a] rounded-full px-5 py-3 transition-colors group">
        {/* PaysoNow icon mark */}
        <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#5ec9d0] to-[#3a7abd] flex items-center justify-center flex-shrink-0">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M11 3H5L3 8l5 5 5-5-2-5z" fill="white" opacity="0.9" />
          </svg>
        </span>
        <span className="text-[#ccc] text-sm font-medium group-hover:text-white transition-colors">Portfolio</span>
        <ChevronRight size={16} className="text-[#555] group-hover:text-[#888] transition-colors" />
      </button>

      {/* Transactions link */}
      <button
        onClick={() => router.push("/transactions")}
        className="flex items-center gap-2.5 text-[#555] hover:text-[#888] transition-colors group"
      >
        <ArrowLeftRight size={18} strokeWidth={1.5} />
        <span className="text-sm tracking-wide">Transactions</span>
      </button>
    </div>
  )
}
