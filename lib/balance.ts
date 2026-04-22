import pb from "./pocketbase"

export async function getTokenBalance(chainId: number, tokenAddress: string): Promise<string> {
  try {
    const token = pb.authStore.token
    if (!token) {
      throw new Error("Not authenticated")
    }

    const response = await fetch("https://wallet.paysonow.com/api/v2/balance-token", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chainid: chainId,
        tokenAddress,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`API error: ${response.statusText}`)
    }

    const jsonData = (await response.json()) as {
      data?: { balance?: string; decimals?: number }
      success?: boolean
    }
    
    const apiData = jsonData.data
    if (!apiData) {
      throw new Error("Invalid API response structure")
    }

    const balance = apiData.balance || "0"
    const decimals = apiData.decimals || 18

    // Convert: balance / 10^decimals
    const divisor = Math.pow(10, decimals)
    const formatted = (BigInt(balance) / BigInt(Math.floor(divisor))).toString()
    const remainder = String(BigInt(balance) % BigInt(Math.floor(divisor))).padStart(decimals, "0")

    const integer = formatted
    const fractional = remainder.slice(0, 4).padEnd(4, "0")

    return `${integer}.${fractional}`
  } catch (error) {
    console.error("[v0] Failed to fetch balance:", error)
    return "0.0000"
  }
}
