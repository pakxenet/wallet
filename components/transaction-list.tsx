"use client"

import { useState, useEffect } from "react"
import { ArrowUpRight, ArrowDownLeft, ExternalLink, Loader2 } from "lucide-react"
import { getTransactionHistory, type Transaction } from "@/lib/transactions"

export default function TransactionList() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchTx() {
      try {
        setLoading(true)
        setError(null)
        const data = await getTransactionHistory()
        setTransactions(data.result || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load transactions")
      } finally {
        setLoading(false)
      }
    }

    fetchTx()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 size={24} className="animate-spin text-[#5ec9b0]" />
      </div>
    )
  }

  if (error) {
    return <div className="text-center py-8 text-red-400 text-sm">{error}</div>
  }

  if (!transactions || transactions.length === 0) {
    return <div className="text-center py-8 text-[#666] text-sm">No transactions yet</div>
  }

  const walletAddress = (typeof window !== "undefined" && localStorage.getItem("paysonow_wallet")) || ""

  return (
    <div className="space-y-3 w-full">
      {transactions.map((tx) => {
        const isOutgoing = tx.from.toLowerCase() === walletAddress.toLowerCase()
        const amount = (BigInt(tx.value) / BigInt(1e15)).toString()
        const shortHash = `${tx.hash.slice(0, 6)}...${tx.hash.slice(-4)}`
        const shortAddress = `${(isOutgoing ? tx.to : tx.from).slice(0, 6)}...${(isOutgoing ? tx.to : tx.from).slice(-4)}`
        const date = new Date(parseInt(tx.timeStamp) * 1000)
        const timeStr = date.toLocaleDateString("en-US", { month: "short", day: "numeric" })

        return (
          <div
            key={tx.hash}
            className="flex items-center justify-between p-3 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg hover:border-[#3a3a3a] transition-colors group"
          >
            {/* Left: Icon + Info */}
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  isOutgoing
                    ? "bg-red-500/20"
                    : "bg-green-500/20"
                }`}
              >
                {isOutgoing ? (
                  <ArrowUpRight size={18} className="text-red-400" />
                ) : (
                  <ArrowDownLeft size={18} className="text-green-400" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-white truncate">
                  {isOutgoing ? "Sent to" : "Received from"} {shortAddress}
                </div>
                <div className="text-xs text-[#666]">{timeStr}</div>
              </div>
            </div>

            {/* Right: Amount + Link */}
            <div className="flex items-center gap-2 ml-2 flex-shrink-0">
              <div className="text-right">
                <div className={`text-sm font-semibold ${isOutgoing ? "text-red-400" : "text-green-400"}`}>
                  {isOutgoing ? "-" : "+"}{amount} PUSD
                </div>
                <a
                  href={`https://exp.paysonow.com/tx/${tx.hash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#666] hover:text-[#999] transition-colors"
                >
                  <ExternalLink size={14} />
                </a>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
