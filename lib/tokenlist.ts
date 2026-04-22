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

const CACHE_KEY = "paysonow_tokenlist"

export function saveTokenCache(tokens: Token[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem(CACHE_KEY, JSON.stringify(tokens))
}

export function getTokenCache(): Token[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return []
    return JSON.parse(raw) as Token[]
  } catch {
    return []
  }
}

export async function getPaysoTokens(): Promise<Token[]> {
  try {
    const response = await fetch("https://tokenlist.tokenine.workers.dev/lists/all")

    if (!response.ok) {
      throw new Error(`Failed to fetch token list: ${response.statusText}`)
    }

    const lists = (await response.json()) as TokenList[]

    // Find the PaysoNow list
    const paysoList = lists.find((list) => list.name === "PaysoNow")
    if (!paysoList) return []

    // Filter tokens on chainId 3773 only
    const tokens = paysoList.tokens.filter((token) => token.chainId === 3773)

    // Save to cache
    saveTokenCache(tokens)

    return tokens
  } catch (error) {
    console.error("Failed to fetch token list:", error)
    return []
  }
}
