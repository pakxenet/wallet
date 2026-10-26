"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { ArrowLeft, RefreshCw } from "lucide-react"
import pb from "@/lib/pocketbase"
import { getPakxeTokens, type Token } from "@/lib/tokenlist"
import { getTokenBalance } from "@/lib/balance"
import WalletHeader from "@/components/wallet-header"

interface TokenWithBalance extends Token {
  balance: string
  loading: boolean
}

export default function PortfolioPage() {
  const router = useRouter()
  const [tokens, setTokens] = useState<TokenWithBalance[]>([])
  const [loading, setLoading] = useState(true)
  const [checked, setChecked] = useState(false)

  async function loadTokens() {
    setLoading(true)
    const list = await getPakxeTokens()

    // Initialize with loading state
    const withLoading: TokenWithBalance[] = list.map((t) => ({
      ...t,
      balance: "0.0000",
      loading: true,
    }))
    setTokens(withLoading)
    setLoading(false)

    // Fetch each token balance in parallel
    const balanceResults = await Promise.all(
      list.map((t) => getTokenBalance(t.chainId, t.address))
    )

    setTokens(
      list.map((t, i) => ({
        ...t,
        balance: balanceResults[i],
        loading: false,
      }))
    )
  }

  useEffect(() => {
    if (!pb.authStore.isValid) {
      router.replace("/login")
    } else {
      setChecked(true)
      loadTokens()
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
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center">
      <div className="relative w-full max-w-sm min-h-screen bg-[#0a0a0a] flex flex-col">
        <WalletHeader />

        {/* Page title row */}
        <div className="flex items-center justify-between px-5 pt-2 pb-5">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-[#555] hover:text-[#888] transition-colors"
            aria-label="Go back"
          >
            <ArrowLeft size={18} strokeWidth={1.5} />
            <span className="text-sm">Back</span>
          </button>
          <span className="text-[#ccc] text-base font-medium">Portfolio</span>
          <button
            onClick={loadTokens}
            disabled={loading}
            className="text-[#555] hover:text-[#888] transition-colors disabled:opacity-40"
            aria-label="Refresh balances"
          >
            <RefreshCw size={16} strokeWidth={1.5} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Network badge */}
        <div className="px-5 mb-4">
          <span className="inline-flex items-center gap-1.5 bg-[#1a1a1a] border border-[#2a2a2a] rounded-full px-3 py-1 text-xs text-[#666] tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5ec9b0]" />
            PakXe Network · Chain 3773
          </span>
        </div>

        {/* Token list */}
        <main className="flex-1 px-5 pb-10">
          {loading ? (
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-20 rounded-2xl bg-[#141414] border border-[#1e1e1e] animate-pulse"
                />
              ))}
            </div>
          ) : tokens.filter((t) => parseFloat(t.balance) > 0).length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <span className="text-[#333] text-4xl">◎</span>
              <p className="text-[#444] text-sm">No tokens with balance found</p>
              <p className="text-[#333] text-xs">Fund your wallet to see your portfolio</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {tokens
                .filter((t) => parseFloat(t.balance) > 0)
                .map((token) => {
                const parts = token.balance.split(".")
                const integer = parts[0]
                const fractional = parts[1] || "0000"
                return (
                  <div
                    key={token.address}
                    className="flex items-center gap-4 bg-[#111] border border-[#1e1e1e] rounded-2xl px-4 py-4 hover:border-[#2a2a2a] transition-colors"
                  >
                    {/* Token logo */}
                    <div className="w-11 h-11 rounded-full bg-[#1a1a1a] border border-[#2a2a2a] overflow-hidden flex-shrink-0 flex items-center justify-center">
                      {token.logoURI ? (
                        <Image
                          src={token.logoURI}
                          alt={token.symbol}
                          width={44}
                          height={44}
                          className="w-full h-full object-cover"
                          crossOrigin="anonymous"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display = "none"
                          }}
                        />
                      ) : (
                        <span className="text-[#555] text-xs font-bold">{token.symbol.slice(0, 2)}</span>
                      )}
                    </div>

                    {/* Token info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-[#e0e0e0] text-sm font-medium truncate">{token.symbol}</p>
                      <p className="text-[#444] text-xs truncate">{token.name}</p>
                    </div>

                    {/* Balance */}
                    <div className="text-right flex-shrink-0">
                      {token.loading ? (
                        <div className="w-16 h-4 bg-[#1e1e1e] rounded animate-pulse" />
                      ) : (
                        <>
                          <p className="text-[#e0e0e0] text-sm font-medium">
                            {integer}
                            <span className="text-[#555] text-xs">.{fractional}</span>
                          </p>
                          <p className="text-[#444] text-xs">{token.symbol}</p>
                        </>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
