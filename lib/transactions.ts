import pb from "@/lib/pocketbase"

export interface AmountPart {
  token: string
  value: string
  decimals: number
  symbol: string
}

export interface EventPart {
  type: "action" | "amount" | "text" | "account"
  value: string | AmountPart
}

export interface KnownEvent {
  type: string
  parts: EventPart[]
  meta: {
    from: string
    to: string
  }
}

export interface Transaction {
  hash: string
  blockNumber: string
  timestamp: number
  from: string
  to: string
  value: string
  status: string
  gasUsed: string
  effectiveGasPrice: string
  knownEvents: KnownEvent[]
}

export interface TransactionResponse {
  transactions: Transaction[]
  total: number
  offset: number
  limit: number
  hasMore: boolean
  error: string | null
}

export async function getTransactionHistory(walletAddress?: string): Promise<TransactionResponse> {
  try {
    // Get wallet address from localStorage or PocketBase if not provided
    const address =
      walletAddress ||
      (typeof window !== "undefined" ? localStorage.getItem("paysonow_wallet") : null) ||
      (pb.authStore.model as Record<string, unknown>)?.wallet

    if (!address) {
      throw new Error("No wallet address found")
    }

    // Fetch directly from external API
    const response = await fetch(
      `https://exp.paysonow.com/api/address/history/${address}?include=all`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      }
    )

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error("[v0] Failed to fetch transactions:", error)
    return { transactions: [], total: 0, offset: 0, limit: 10, hasMore: false, error: "Failed to load" }
  }
}
