"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { X, ChevronDown, Send, CheckCircle, AlertCircle } from "lucide-react"
import { getTokenCache } from "@/lib/tokenlist"
import { sendToken } from "@/lib/send"
import { type Token } from "@/lib/tokenlist"
import { Spinner } from "@/components/ui/spinner"

interface SendModalProps {
  open: boolean
  onClose: () => void
}

type Step = "form" | "confirm" | "success" | "error"

export default function SendModal({ open, onClose }: SendModalProps) {
  const [tokens, setTokens] = useState<Token[]>([])
  const [selectedToken, setSelectedToken] = useState<Token | null>(null)
  const [tokenPickerOpen, setTokenPickerOpen] = useState(false)
  const [toAddress, setToAddress] = useState("")
  const [amount, setAmount] = useState("")
  const [secretKey, setSecretKey] = useState("")
  const [step, setStep] = useState<Step>("form")
  const [loading, setLoading] = useState(false)
  const [txHash, setTxHash] = useState("")
  const [errorMsg, setErrorMsg] = useState("")

  useEffect(() => {
    if (open) {
      const cached = getTokenCache()
      setTokens(cached)
      if (cached.length > 0 && !selectedToken) {
        setSelectedToken(cached[0])
      }
      // Reset form when opening
      setStep("form")
      setToAddress("")
      setAmount("")
      setSecretKey("")
      setErrorMsg("")
      setTxHash("")
    }
  }, [open])

  if (!open) return null

  const isFormValid = toAddress.trim().length > 0 && parseFloat(amount) > 0

  async function handleSend() {
    if (!selectedToken || !isFormValid) return
    setLoading(true)
    try {
      const result = await sendToken({
        chainid: selectedToken.chainId,
        tokenAddress: selectedToken.address,
        to: toAddress.trim(),
        amount: amount.trim(),
        ...(secretKey ? { passwordSecretkey: secretKey } : {}),
      })
      setTxHash(result.txHash || "")
      setStep("success")
    } catch (err: unknown) {
      const e = err as Error
      setErrorMsg(e.message || "Transaction failed")
      setStep("error")
    } finally {
      setLoading(false)
    }
  }

  function handleClose() {
    setStep("form")
    setToAddress("")
    setAmount("")
    setSecretKey("")
    setErrorMsg("")
    setTxHash("")
    setTokenPickerOpen(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Sheet */}
      <div className="relative w-full max-w-sm bg-[#111] border border-[#222] rounded-t-3xl px-6 pt-5 pb-10 z-10">
        {/* Handle bar */}
        <div className="w-10 h-1 bg-[#333] rounded-full mx-auto mb-5" />

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-[#e0e0e0] text-base font-semibold">
            {step === "form" && "Send"}
            {step === "confirm" && "Confirm Send"}
            {step === "success" && "Sent"}
            {step === "error" && "Failed"}
          </h2>
          <button
            onClick={handleClose}
            className="text-[#555] hover:text-[#888] transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* ── FORM STEP ── */}
        {step === "form" && (
          <div className="flex flex-col gap-4">
            {/* Token selector */}
            <div>
              <label className="text-[#666] text-xs mb-1.5 block">Token</label>
              <button
                onClick={() => setTokenPickerOpen(!tokenPickerOpen)}
                className="w-full flex items-center gap-3 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3 hover:border-[#3a3a3a] transition-colors"
              >
                {selectedToken ? (
                  <>
                    {selectedToken.logoURI && (
                      <Image
                        src={selectedToken.logoURI}
                        alt={selectedToken.symbol}
                        width={28}
                        height={28}
                        className="w-7 h-7 rounded-full"
                        crossOrigin="anonymous"
                      />
                    )}
                    <span className="flex-1 text-left text-[#e0e0e0] text-sm font-medium">
                      {selectedToken.symbol}
                    </span>
                    <span className="text-[#444] text-xs">{selectedToken.name}</span>
                  </>
                ) : (
                  <span className="flex-1 text-left text-[#555] text-sm">Select token</span>
                )}
                <ChevronDown size={16} className="text-[#555]" />
              </button>

              {/* Token picker dropdown */}
              {tokenPickerOpen && tokens.length > 0 && (
                <div className="mt-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl overflow-hidden">
                  {tokens.map((token) => (
                    <button
                      key={token.address}
                      onClick={() => {
                        setSelectedToken(token)
                        setTokenPickerOpen(false)
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#222] transition-colors"
                    >
                      {token.logoURI && (
                        <Image
                          src={token.logoURI}
                          alt={token.symbol}
                          width={28}
                          height={28}
                          className="w-7 h-7 rounded-full"
                          crossOrigin="anonymous"
                        />
                      )}
                      <span className="flex-1 text-left text-[#e0e0e0] text-sm">{token.symbol}</span>
                      <span className="text-[#444] text-xs">{token.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* To address */}
            <div>
              <label className="text-[#666] text-xs mb-1.5 block">To Address</label>
              <input
                type="text"
                placeholder="0x..."
                value={toAddress}
                onChange={(e) => setToAddress(e.target.value)}
                className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3 text-[#e0e0e0] text-sm placeholder:text-[#444] focus:outline-none focus:border-[#3a9c8a] transition-colors font-mono"
              />
            </div>

            {/* Amount */}
            <div>
              <label className="text-[#666] text-xs mb-1.5 block">Amount</label>
              <input
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="0"
                step="any"
                className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3 text-[#e0e0e0] text-sm placeholder:text-[#444] focus:outline-none focus:border-[#3a9c8a] transition-colors"
              />
            </div>

            {/* Secret key (optional) */}
            <div>
              <label className="text-[#666] text-xs mb-1.5 block">
                PIN / Secret Key <span className="text-[#444]">(if required)</span>
              </label>
              <input
                type="password"
                placeholder="Leave empty if not set"
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3 text-[#e0e0e0] text-sm placeholder:text-[#444] focus:outline-none focus:border-[#3a9c8a] transition-colors"
              />
            </div>

            <button
              onClick={() => setStep("confirm")}
              disabled={!isFormValid || !selectedToken}
              className="mt-2 w-full h-12 bg-gradient-to-r from-teal-600 to-blue-600 hover:from-teal-500 hover:to-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl font-medium text-sm transition-all flex items-center justify-center gap-2"
            >
              <Send size={16} />
              Review
            </button>
          </div>
        )}

        {/* ── CONFIRM STEP ── */}
        {step === "confirm" && selectedToken && (
          <div className="flex flex-col gap-5">
            <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-4 flex flex-col gap-3">
              <Row label="Token" value={`${selectedToken.symbol} (${selectedToken.name})`} />
              <Row label="To" value={toAddress} mono />
              <Row label="Amount" value={`${amount} ${selectedToken.symbol}`} highlight />
              {secretKey && <Row label="PIN" value="••••••••" />}
            </div>

            <p className="text-[#555] text-xs text-center">
              Please verify the details above before sending.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setStep("form")}
                className="flex-1 h-12 bg-[#1a1a1a] border border-[#2a2a2a] text-[#888] rounded-xl text-sm hover:border-[#3a3a3a] transition-colors"
              >
                Back
              </button>
              <button
                onClick={handleSend}
                disabled={loading}
                className="flex-1 h-12 bg-gradient-to-r from-teal-600 to-blue-600 hover:from-teal-500 hover:to-blue-500 disabled:opacity-60 text-white rounded-xl font-medium text-sm transition-all flex items-center justify-center gap-2"
              >
                {loading ? <Spinner className="w-5 h-5" /> : <>Confirm Send</>}
              </button>
            </div>
          </div>
        )}

        {/* ── SUCCESS STEP ── */}
        {step === "success" && (
          <div className="flex flex-col items-center gap-5 py-4">
            <CheckCircle size={52} className="text-teal-400" strokeWidth={1.5} />
            <div className="text-center">
              <p className="text-[#e0e0e0] font-semibold text-base">Transaction Sent</p>
              <p className="text-[#555] text-xs mt-1">Your transfer has been submitted.</p>
            </div>
            {txHash && (
              <div className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3">
                <p className="text-[#555] text-xs mb-1">Tx Hash</p>
                <p className="text-[#888] text-xs font-mono break-all">{txHash}</p>
              </div>
            )}
            <button
              onClick={handleClose}
              className="w-full h-12 bg-[#1a1a1a] border border-[#2a2a2a] text-[#ccc] rounded-xl text-sm hover:border-[#3a3a3a] transition-colors"
            >
              Close
            </button>
          </div>
        )}

        {/* ── ERROR STEP ── */}
        {step === "error" && (
          <div className="flex flex-col items-center gap-5 py-4">
            <AlertCircle size={52} className="text-red-400" strokeWidth={1.5} />
            <div className="text-center">
              <p className="text-[#e0e0e0] font-semibold text-base">Transaction Failed</p>
              <p className="text-red-400 text-xs mt-1">{errorMsg}</p>
            </div>
            <div className="flex gap-3 w-full">
              <button
                onClick={() => setStep("form")}
                className="flex-1 h-12 bg-[#1a1a1a] border border-[#2a2a2a] text-[#888] rounded-xl text-sm hover:border-[#3a3a3a] transition-colors"
              >
                Try Again
              </button>
              <button
                onClick={handleClose}
                className="flex-1 h-12 bg-[#1a1a1a] border border-[#2a2a2a] text-[#888] rounded-xl text-sm hover:border-[#3a3a3a] transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function Row({ label, value, mono, highlight }: { label: string; value: string; mono?: boolean; highlight?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-[#555] text-xs flex-shrink-0">{label}</span>
      <span className={`text-right text-xs break-all ${mono ? "font-mono text-[#888]" : ""} ${highlight ? "text-teal-400 font-semibold" : "text-[#ccc]"}`}>
        {value}
      </span>
    </div>
  )
}
