import pb from "@/lib/pocketbase"

export interface SendParams {
  chainid: number
  tokenAddress: string
  to: string
  amount: string
  passwordSecretkey?: string
}

export interface SendResult {
  success: boolean
  txHash?: string
  message?: string
}

export async function sendToken(params: SendParams): Promise<SendResult> {
  const token = pb.authStore.token
  if (!token) throw new Error("Not authenticated")

  const response = await fetch("https://wallet.paysonow.com/api/v2/send-token", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(params),
  })

  const data = (await response.json()) as { success?: boolean; txHash?: string; message?: string; error?: string }

  if (!response.ok) {
    throw new Error(data.message || data.error || "Failed to send token")
  }

  return {
    success: data.success ?? true,
    txHash: data.txHash,
    message: data.message,
  }
}
