import pb from "@/lib/pocketbase"

export interface Transaction {
  hash: string
  from: string
  to: string
  value: string
  blockNumber: number
  timeStamp: string
  input: string
  contractAddress: string
  gasUsed: string
  gasPrice: string
  isError: string
  txreceipt_status: string
  functionName: string
  methodId: string
}

export interface TransactionResponse {
  status: string
  message: string
  result: Transaction[]
}

export async function getTransactionHistory(walletAddress?: string): Promise<TransactionResponse> {
  try {
    // Get wallet address from localStorage or PocketBase if not provided
    const address =
      walletAddress ||
      localStorage.getItem("paysonow_wallet") ||
      (pb.authStore.model as Record<string, unknown>)?.wallet

    if (!address) {
      throw new Error("No wallet address found")
    }

    const response = await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ walletAddress: address }),
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error("[v0] Failed to fetch transactions:", error)
    return { status: "0", message: "Error", result: [] }
  }
}
