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

const CACHE_KEY = "pakxe_tokenlist"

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

export async function getPakxeTokens(): Promise<Token[]> {
  try {
    const response = await fetch("https://tokenlist.tokenine.workers.dev/lists/all")

    if (!response.ok) {
      throw new Error(`Failed to fetch token list: ${response.statusText}`)
    }

    const lists = (await response.json()) as TokenList[]

    // Find the PakXe list (API still uses legacy name "PaysoNow")
    const pakxeList = lists.find((list) => list.name === "PaysoNow" || list.name === "PakXe")
    if (!pakxeList) return []

    // Filter tokens on chainId 3773 only
    const tokens = pakxeList.tokens.filter((token: Token) => token.chainId === 3773)

    // Save to cache
    saveTokenCache(tokens)

    return tokens
  } catch (error) {
    console.error("Failed to fetch token list:", error)
    return []
  }
}
