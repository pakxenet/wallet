import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { walletAddress } = await request.json()

    if (!walletAddress) {
      return NextResponse.json({ error: "Missing walletAddress" }, { status: 400 })
    }

    const response = await fetch(
      `https://exp.paysonow.com/api/address/history/${walletAddress}?include=all`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      }
    )

    if (!response.ok) {
      return NextResponse.json({ error: "Failed to fetch transactions" }, { status: response.status })
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Transactions API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
