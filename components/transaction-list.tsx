"use client"

import { useState, useEffect } from "react"
import { ArrowUpRight, ArrowDownLeft, ExternalLink, Loader2 } from "lucide-react"
import { getTransactionHistory, type Transaction, type AmountPart } from "@/lib/transactions"

export default function TransactionList() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [walletAddress, setWalletAddress] = useState("")

  useEffect(() => {
    const address = localStorage.getItem("paysonow_wallet") || ""
    setWalletAddress(address)

    async function fetchTx() {
      try {
        setLoading(true)
        setError(null)
        const data = await getTransactionHistory()
        setTransactions(data.transactions || [])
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

  return (
    <div className="space-y-3 w-full">
      {transactions.map((tx) => {
        // Parse knownEvents to get amount and direction
        const event = tx.knownEvents?.[0]
        const meta = event?.meta
        // If meta.from is user's wallet → Sent/Outgoing, otherwise → Received/Incoming
        const isOutgoing = meta?.from?.toLowerCase() === walletAddress.toLowerCase()

        // Get amount from parts
        let amount = "0"
        let symbol = "PUSD"
        if (event?.parts) {
          const amountPart = event.parts.find((p) => p.type === "amount")
          if (amountPart && typeof amountPart.value === "object") {
            const amountData = amountPart.value as AmountPart
            const rawValue = BigInt(amountData.value)
            const divisor = BigInt(Math.pow(10, amountData.decimals))
            const intPart = rawValue / divisor
            const decPart = rawValue % divisor
            amount = `${intPart}.${decPart.toString().padStart(amountData.decimals, "0").slice(0, 4)}`
            symbol = amountData.symbol
          }
        }

        // Get counterparty address
        const counterparty = isOutgoing ? meta?.to : meta?.from
        const shortAddress = counterparty
          ? `${counterparty.slice(0, 6)}...${counterparty.slice(-4)}`
          : "Unknown"

        // Format timestamp
        const date = new Date(tx.timestamp * 1000)
        const timeStr = date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })

        return (
          <div
            key={tx.hash}
            className="flex items-center justify-between p-3 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg hover:border-[#3a3a3a] transition-colors group"
          >
            {/* Left: Icon + Info */}
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  isOutgoing ? "bg-red-500/20" : "bg-green-500/20"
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
            <div className="flex items-center gap-3 ml-2 flex-shrink-0">
              <div className="text-right">
                <div className={`text-sm font-semibold ${isOutgoing ? "text-red-400" : "text-green-400"}`}>
                  {isOutgoing ? "-" : "+"}
                  {amount} {symbol}
                </div>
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
        )
      })}
    </div>
  )
}
