"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import AuthLayout from "@/components/auth-layout"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Mail, ArrowRight } from "lucide-react"
import pb from "@/lib/pocketbase"

export default function RegisterPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      // Create user with email only (passwordless)
      await pb.collection("users").create({
        email,
        emailVisibility: true,
      })

      // Request OTP for verification
      await pb.collection("users").requestOTP(email)

      setSuccess(true)
      // Redirect to login with email prefilled
      setTimeout(() => {
        router.push(`/login?email=${encodeURIComponent(email)}`)
      }, 1500)
    } catch (err: unknown) {
      const pbError = err as { response?: { message?: string } }
      setError(pbError?.response?.message || "Registration failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Create Account"
      subtitle="Enter your email to get started"
      showTabs={true}
      emailForm={
        success ? (
          <div className="text-center mt-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/20 mb-4">
              <Mail className="w-8 h-8 text-emerald-400" />
            </div>
            <p className="text-white text-lg mb-2">Check your email</p>
            <p className="text-[#888] text-sm">
              {"We've sent an OTP to"} <span className="text-white">{email}</span>
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-6 mt-8">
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

            {/* Login link */}
            <p className="text-center text-[#888] text-sm mt-4">
              Already have an account?{" "}
              <Link href="/login" className="text-emerald-400 hover:text-emerald-300 transition-colors">
                Sign in
              </Link>
            </p>
          </form>
        )
      }
    >
      {null}
    </AuthLayout>
  )
}
