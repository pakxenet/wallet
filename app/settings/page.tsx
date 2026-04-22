"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Lock, Eye, EyeOff, ShieldCheck, ShieldAlert, AlertTriangle } from "lucide-react"
import pb from "@/lib/pocketbase"

type Step = "form" | "success"

export default function SettingsPage() {
  const router = useRouter()
  const [checked, setChecked] = useState(false)

  // PIN form state
  const [oldPin, setOldPin] = useState("")
  const [newPin, setNewPin] = useState("")
  const [confirmPin, setConfirmPin] = useState("")
  const [showOld, setShowOld] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [step, setStep] = useState<Step>("form")

  useEffect(() => {
    if (!pb.authStore.isValid) {
      router.replace("/login")
    } else {
      setChecked(true)
    }
  }, [router])

  async function handleChangePin(e: React.FormEvent) {
    e.preventDefault()
    setError("")

    if (oldPin.length < 4) {
      setError("Current PIN must be at least 4 characters.")
      return
    }
    if (newPin.length < 4) {
      setError("New PIN must be at least 4 characters.")
      return
    }
    if (newPin !== confirmPin) {
      setError("New PIN and confirmation do not match.")
      return
    }
    if (newPin === oldPin) {
      setError("New PIN must be different from the current PIN.")
      return
    }

    setLoading(true)
    try {
      const response = await fetch("https://wallet.paysonow.com/api/v2/change-pin", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${pb.authStore.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          oldPasswordSecretkey: oldPin,
          newPasswordSecretkey: newPin,
        }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error((data as { message?: string }).message || "Failed to change PIN. Please check your current PIN.")
      }

      setStep("success")
      setOldPin("")
      setNewPin("")
      setConfirmPin("")
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setLoading(false)
    }
  }

  if (!checked) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#1a9c8a] border-t-transparent animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center">
      <div className="relative w-full max-w-sm min-h-screen bg-[#0a0a0a] flex flex-col overflow-hidden">

        {/* Header */}
        <header className="flex items-center justify-between px-5 pt-6 pb-4 border-b border-[#1e1e1e]">
          <button
            onClick={() => router.back()}
            className="text-[#555] hover:text-[#888] transition-colors p-1"
            aria-label="Go back"
          >
            <ArrowLeft size={24} strokeWidth={1.5} />
          </button>
          <h1 className="text-base font-semibold text-white tracking-wide">Settings</h1>
          <div className="w-6" />
        </header>

        {/* Content */}
        <main className="flex-1 px-5 py-6 flex flex-col gap-5">

          {/* Non-Custodial Warning Card */}
          <div className="bg-[#1a1000] border border-[#3a2800] rounded-2xl p-4 flex gap-3">
            <AlertTriangle size={18} className="text-amber-400 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
            <div className="flex flex-col gap-1">
              <p className="text-amber-400 text-xs font-semibold uppercase tracking-wider">Important Notice</p>
              <p className="text-[#b08030] text-xs leading-relaxed">
                After changing your PIN, your wallet becomes <span className="text-amber-300 font-semibold">non-custodial</span> — PaysoNow will no longer store your PIN. You must enter your PIN for every transaction. If you lose your PIN, transactions will not be possible.
              </p>
            </div>
          </div>

          {/* Change PIN Card */}
          <div className="bg-[#111] border border-[#222] rounded-2xl overflow-hidden">
            {/* Card header */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#1e1e1e]">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#5ec9d0] to-[#3a7abd] flex items-center justify-center flex-shrink-0">
                <Lock size={14} strokeWidth={2} className="text-white" />
              </div>
              <div>
                <p className="text-white text-sm font-semibold">Change PIN</p>
                <p className="text-[#555] text-xs">Secure your wallet with a private PIN</p>
              </div>
            </div>

            {/* Mode badges */}
            <div className="flex items-center gap-2 px-5 pt-4 pb-2">
              <div className="flex items-center gap-1.5 bg-[#0a2a1a] border border-[#1a4a2a] rounded-full px-3 py-1">
                <ShieldCheck size={11} className="text-[#4caf80]" />
                <span className="text-[#4caf80] text-[10px] font-medium uppercase tracking-wider">Custodial (Before)</span>
              </div>
              <span className="text-[#333] text-xs">→</span>
              <div className="flex items-center gap-1.5 bg-[#1a1a2a] border border-[#2a2a4a] rounded-full px-3 py-1">
                <ShieldAlert size={11} className="text-[#7a8adf]" />
                <span className="text-[#7a8adf] text-[10px] font-medium uppercase tracking-wider">Non-Custodial (After)</span>
              </div>
            </div>

            {step === "success" ? (
              /* Success state */
              <div className="flex flex-col items-center gap-3 px-5 py-8">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#5ec9d0] to-[#3a7abd] flex items-center justify-center">
                  <ShieldCheck size={28} strokeWidth={1.5} className="text-white" />
                </div>
                <p className="text-white font-semibold text-base">PIN Changed Successfully</p>
                <p className="text-[#555] text-xs text-center leading-relaxed">
                  Your wallet is now non-custodial. Remember your new PIN — it is required for all future transactions.
                </p>
                <button
                  onClick={() => setStep("form")}
                  className="mt-2 text-[#5ec9d0] text-xs hover:text-white transition-colors"
                >
                  Change again
                </button>
              </div>
            ) : (
              /* Form */
              <form onSubmit={handleChangePin} className="flex flex-col gap-4 px-5 py-5">
                {/* Current PIN */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#666] text-xs tracking-wide">Current PIN</label>
                  <div className="relative flex items-center">
                    <input
                      type={showOld ? "text" : "password"}
                      inputMode="numeric"
                      value={oldPin}
                      onChange={(e) => setOldPin(e.target.value)}
                      placeholder="Enter current PIN"
                      className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-xl px-4 py-3 text-white text-sm placeholder-[#333] focus:outline-none focus:border-[#5ec9d0] transition-colors pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowOld((v) => !v)}
                      className="absolute right-3 text-[#444] hover:text-[#888] transition-colors"
                      aria-label="Toggle visibility"
                    >
                      {showOld ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
                    </button>
                  </div>
                </div>

                {/* New PIN */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#666] text-xs tracking-wide">New PIN</label>
                  <div className="relative flex items-center">
                    <input
                      type={showNew ? "text" : "password"}
                      inputMode="numeric"
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                      placeholder="Enter new PIN"
                      className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-xl px-4 py-3 text-white text-sm placeholder-[#333] focus:outline-none focus:border-[#5ec9d0] transition-colors pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((v) => !v)}
                      className="absolute right-3 text-[#444] hover:text-[#888] transition-colors"
                      aria-label="Toggle visibility"
                    >
                      {showNew ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
                    </button>
                  </div>
                </div>

                {/* Confirm PIN */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#666] text-xs tracking-wide">Confirm New PIN</label>
                  <div className="relative flex items-center">
                    <input
                      type={showConfirm ? "text" : "password"}
                      inputMode="numeric"
                      value={confirmPin}
                      onChange={(e) => setConfirmPin(e.target.value)}
                      placeholder="Confirm new PIN"
                      className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-xl px-4 py-3 text-white text-sm placeholder-[#333] focus:outline-none focus:border-[#5ec9d0] transition-colors pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      className="absolute right-3 text-[#444] hover:text-[#888] transition-colors"
                      aria-label="Toggle visibility"
                    >
                      {showConfirm ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
                    </button>
                  </div>
                </div>

                {/* PIN match indicator */}
                {confirmPin.length > 0 && (
                  <div className={`flex items-center gap-1.5 text-xs ${newPin === confirmPin ? "text-[#4caf80]" : "text-red-400"}`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${newPin === confirmPin ? "bg-[#4caf80]" : "bg-red-400"}`} />
                    {newPin === confirmPin ? "PINs match" : "PINs do not match"}
                  </div>
                )}

                {/* Error */}
                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                    <p className="text-red-400 text-xs leading-relaxed">{error}</p>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading || newPin !== confirmPin || !oldPin || !newPin}
                  className="w-full bg-gradient-to-r from-[#5ec9d0] to-[#3a7abd] text-white font-semibold text-sm py-3.5 rounded-xl transition-opacity disabled:opacity-40 mt-1 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  ) : (
                    "Change PIN"
                  )}
                </button>
              </form>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
