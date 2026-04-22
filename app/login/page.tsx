"use client"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import AuthLayout from "@/components/auth-layout"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { Mail, ArrowRight, ArrowLeft } from "lucide-react"
import pb from "@/lib/pocketbase"
import { getPaysoTokens } from "@/lib/tokenlist"

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [step, setStep] = useState<"email" | "otp">("email")
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [otpId, setOtpId] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Check if email is prefilled from register
  useEffect(() => {
    const prefillEmail = searchParams.get("email")
    if (prefillEmail) {
      setEmail(prefillEmail)
      // Auto-request OTP if coming from register
      handleRequestOTP(prefillEmail)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  const handleRequestOTP = async (emailToUse?: string) => {
    const targetEmail = emailToUse || email
    setError("")
    setLoading(true)

    try {
      const result = await pb.collection("users").requestOTP(targetEmail)
      setOtpId(result.otpId)
      setStep("otp")
    } catch (err: unknown) {
      const pbError = err as { response?: { message?: string } }
      setError(pbError?.response?.message || "Failed to send OTP. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOTP = async () => {
    setError("")
    setLoading(true)

    try {
      const authData = await pb.collection("users").authWithOTP(otpId, otp)
      // Store wallet address for use in Receive button
      const walletAddress = (authData.record as Record<string, unknown>)?.wallet as string | undefined
      if (walletAddress) {
        localStorage.setItem("paysonow_wallet", walletAddress)
      } else {
        localStorage.removeItem("paysonow_wallet")
      }
      // Pre-fetch and cache token list in background
      getPaysoTokens()
      router.push("/")
    } catch (err: unknown) {
      const pbError = err as { response?: { message?: string } }
      setError(pbError?.response?.message || "Invalid OTP. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleRequestOTP()
  }

  const handleOTPSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (otp.length === 8) {
      handleVerifyOTP()
    }
  }

  return (
    <AuthLayout
      title={step === "email" ? "Welcome Back" : "Enter OTP"}
      subtitle={
        step === "email"
          ? "Sign in with your email"
          : `Enter the 8-digit code sent to ${email}`
      }
      showTabs={step === "email"}
      emailForm={step === "email" ? (
        <form onSubmit={handleEmailSubmit} className="flex flex-col gap-6 mt-8">
          {/* Email input */}
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#555]">
              <Mail size={18} />
            </div>
            <Input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-12 pl-10 bg-[#1a1a1a] border-[#333] text-white placeholder:text-[#666] focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
            />
          </div>

          {/* Error message */}
          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}

          {/* Submit button */}
          <Button
            type="submit"
            disabled={loading || !email}
            className="h-12 bg-gradient-to-r from-teal-500 to-blue-500 hover:from-teal-600 hover:to-blue-600 text-white font-medium rounded-xl"
          >
            {loading ? (
              <Spinner className="w-5 h-5" />
            ) : (
              <>
                Continue
                <ArrowRight size={18} />
              </>
            )}
          </Button>

          {/* Register link */}
          <p className="text-center text-[#888] text-sm mt-4">
            {"Don't have an account?"}{" "}
            <Link href="/register" className="text-emerald-400 hover:text-emerald-300 transition-colors">
              Sign up
            </Link>
          </p>
        </form>
      ) : null}
    >
      {step === "otp" && (
        <form onSubmit={handleOTPSubmit} className="flex flex-col gap-6">
          {/* Back button */}
          <button
            type="button"
            onClick={() => {
              setStep("email")
              setOtp("")
              setError("")
            }}
            className="flex items-center gap-2 text-[#888] hover:text-white transition-colors self-start"
          >
            <ArrowLeft size={16} />
            <span className="text-sm">Change email</span>
          </button>

          {/* OTP input */}
          <div className="flex justify-center">
            <InputOTP
              maxLength={8}
              value={otp}
              onChange={setOtp}
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} className="w-10 h-12 bg-[#1a1a1a] border-[#333] text-white text-lg" />
                <InputOTPSlot index={1} className="w-10 h-12 bg-[#1a1a1a] border-[#333] text-white text-lg" />
                <InputOTPSlot index={2} className="w-10 h-12 bg-[#1a1a1a] border-[#333] text-white text-lg" />
                <InputOTPSlot index={3} className="w-10 h-12 bg-[#1a1a1a] border-[#333] text-white text-lg" />
              </InputOTPGroup>
              <div className="w-4" />
              <InputOTPGroup>
                <InputOTPSlot index={4} className="w-10 h-12 bg-[#1a1a1a] border-[#333] text-white text-lg" />
                <InputOTPSlot index={5} className="w-10 h-12 bg-[#1a1a1a] border-[#333] text-white text-lg" />
                <InputOTPSlot index={6} className="w-10 h-12 bg-[#1a1a1a] border-[#333] text-white text-lg" />
                <InputOTPSlot index={7} className="w-10 h-12 bg-[#1a1a1a] border-[#333] text-white text-lg" />
              </InputOTPGroup>
            </InputOTP>
          </div>

          {/* Error message */}
          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}

          {/* Submit button */}
          <Button
            type="submit"
            disabled={loading || otp.length !== 8}
            className="h-12 bg-gradient-to-r from-teal-500 to-blue-500 hover:from-teal-600 hover:to-blue-600 text-white font-medium rounded-xl"
          >
            {loading ? (
              <Spinner className="w-5 h-5" />
            ) : (
              <>
                Verify
                <ArrowRight size={18} />
              </>
            )}
          </Button>

          {/* Resend OTP */}
          <button
            type="button"
            onClick={() => handleRequestOTP()}
            disabled={loading}
            className="text-center text-emerald-400 hover:text-emerald-300 text-sm transition-colors disabled:opacity-50"
          >
            Resend OTP
          </button>
        </form>
      )}
    </AuthLayout>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <AuthLayout title="Welcome Back" subtitle="Sign in with your email">
        <div className="flex justify-center py-12">
          <Spinner className="w-8 h-8 text-emerald-400" />
        </div>
      </AuthLayout>
    }>
      <LoginForm />
    </Suspense>
  )
}
