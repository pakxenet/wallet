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
        chainId,
        tokenAddress,
      }),
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`)
    }

    const data = (await response.json()) as { balance?: string; decimal?: number }
    const balance = data.balance || "0"
    const decimal = data.decimal || 18

    // Convert: balance / 10^decimal
    const divisor = Math.pow(10, decimal)
    const formatted = (BigInt(balance) / BigInt(Math.floor(divisor))).toString()
    const remainder = String(BigInt(balance) % BigInt(Math.floor(divisor))).padStart(decimal, "0")

    const integer = formatted
    const fractional = remainder.slice(0, 4).padEnd(4, "0")

    return `${integer}.${fractional}`
  } catch (error) {
    console.error("[v0] Failed to fetch balance:", error)
    return "0.0000"
  }
}
