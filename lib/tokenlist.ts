export interface Token {
  name: string
  symbol: string
  decimals: number
  chainId: number
  address: string
  logoURI: string
}

interface TokenList {
  name: string
  tokens: Token[]
}

export async function getPaysoTokens(): Promise<Token[]> {
  try {
    const response = await fetch("https://tokenlist.tokenine.workers.dev/lists/all", {
      next: { revalidate: 300 },
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch token list: ${response.statusText}`)
    }

    const lists = (await response.json()) as TokenList[]

    // Find the PaysoNow list
    const paysoList = lists.find((list) => list.name === "PaysoNow")
    if (!paysoList) return []

    // Filter tokens on chainId 3773 only
    return paysoList.tokens.filter((token) => token.chainId === 3773)
  } catch (error) {
    console.error("[v0] Failed to fetch token list:", error)
    return []
  }
}
