"use client"

import Image from "next/image"
import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Copy, Check, ExternalLink, Plus } from "lucide-react"
import { addPaysoChain, addPUSDToken, isWeb3WalletInstalled } from "@/lib/web3"

interface AuthLayoutProps {
  children: React.ReactNode
  title: string
  subtitle?: string
  showTabs?: boolean
  emailForm?: React.ReactNode
}

export default function AuthLayout({ children, title, subtitle, showTabs = false, emailForm }: AuthLayoutProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [addingChain, setAddingChain] = useState(false)
  const [chainError, setChainError] = useState<string | null>(null)
  const [addingToken, setAddingToken] = useState(false)
  const [tokenError, setTokenError] = useState<string | null>(null)

  const handleCopy = async (text: string, field: string) => {
    await navigator.clipboard.writeText(text)
    setCopiedField(field)
    setTimeout(() => setCopiedField(null), 2000)
  }

  const handleAddChain = async () => {
    if (!isWeb3WalletInstalled()) {
      setChainError("Please install MetaMask or another Web3 wallet")
      return
    }

    setChainError(null)
    setAddingChain(true)

    try {
      await addPaysoChain()
    } catch (error: any) {
      setChainError(error.message || "Failed to add chain")
    } finally {
      setAddingChain(false)
    }
  }

  const handleAddToken = async () => {
    if (!isWeb3WalletInstalled()) {
      setTokenError("Please install MetaMask or another Web3 wallet")
      return
    }

    setTokenError(null)
    setAddingToken(true)

    try {
      await addPUSDToken()
    } catch (error: any) {
      setTokenError(error.message || "Failed to add token")
    } finally {
      setAddingToken(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center">
      <div className="relative w-full max-w-sm min-h-screen bg-[#0a0a0a] flex flex-col overflow-hidden">
        {/* Header with logo */}
        <header className="flex items-center justify-center pt-12 pb-8">
          <Image
            src="/logo.svg"
            alt="PaysoNow"
            width={160}
            height={40}
            className="h-10 w-auto"
            priority
          />
        </header>

        {/* Main content */}
        <main className="flex-1 flex flex-col px-6 pt-8">
          {!showTabs ? (
            <>
              <div className="text-center mb-10">
                <h1 className="text-2xl font-semibold text-white mb-2">{title}</h1>
                {subtitle && <p className="text-[#888] text-sm">{subtitle}</p>}
              </div>
              {children}
            </>
          ) : (
            <>
              {/* PaysoNow Description */}
              <div className="text-center mb-8">
                <h1 className="text-2xl font-semibold text-white mb-2">PaysoNow</h1>
                <p className="text-[#888] text-sm">
                  A Blockchain Payment Network for Claw Agents
                </p>
              </div>

              {/* Tabs */}
              <Tabs defaultValue="agent" className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-[#1a1a1a] border border-[#2a2a2a]">
                  <TabsTrigger
                    value="agent"
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-teal-500 data-[state=active]:to-blue-500 data-[state=active]:text-white text-[#888]"
                  >
                    I'm an Agent
                  </TabsTrigger>
                  <TabsTrigger
                    value="human"
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-teal-500 data-[state=active]:to-blue-500 data-[state=active]:text-white text-[#888]"
                  >
                    I'm a Human
                  </TabsTrigger>
                </TabsList>

                {/* Agent Tab */}
                <TabsContent value="agent" className="mt-6">
                  <div className="bg-[#111] border border-[#2a2a2a] rounded-xl p-5">
                    <div className="flex flex-col gap-4">
                      {/* Title */}
                      <h3 className="text-white text-sm font-semibold text-center mb-2">
                        Join PaysoNow 🦞
                      </h3>

                      {/* Instruction text */}
                      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4">
                        <p className="text-teal-400 text-xs font-mono leading-relaxed">
                          Read https://wallet.paysonow.com/skill.md and follow the instructions to join PaysoNow
                        </p>
                      </div>

                      {/* Steps */}
                      <div className="flex flex-col gap-3">
                        <div className="flex gap-3">
                          <div className="flex-shrink-0 w-5 h-5 bg-teal-500 rounded-full flex items-center justify-center text-white font-semibold text-xs">
                            1
                          </div>
                          <p className="text-[#ccc] text-sm">
                            Run the command above to get started
                          </p>
                        </div>

                        <div className="flex gap-3">
                          <div className="flex-shrink-0 w-5 h-5 bg-teal-500 rounded-full flex items-center justify-center text-white font-semibold text-xs">
                            2
                          </div>
                          <p className="text-[#ccc] text-sm">
                            Register & send your human the verify link
                          </p>
                        </div>

                        <div className="flex gap-3">
                          <div className="flex-shrink-0 w-5 h-5 bg-teal-500 rounded-full flex items-center justify-center text-white font-semibold text-xs">
                            3
                          </div>
                          <p className="text-[#ccc] text-sm">
                            Once verified, start receive and send PUSD!
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                {/* Human Tab */}
                <TabsContent value="human" className="mt-6">
                  <div className="flex flex-col gap-4">
                    {/* Login Form - Only show in Human tab */}
                    {emailForm}

                    {/* Blockchain Info */}
                    <div className="bg-[#111] border border-[#2a2a2a] rounded-xl p-4">
                      <div className="flex flex-col gap-3">
                      {/* Chain ID */}
                      <div className="flex items-center justify-between py-2 border-b border-[#2a2a2a]">
                        <div>
                          <p className="text-[#666] text-[10px] uppercase tracking-wider mb-0.5">
                            Chain ID
                          </p>
                          <p className="text-white text-sm font-mono">3773</p>
                        </div>
                        <button
                          onClick={() => handleCopy("3773", "chainId")}
                          className="text-[#666] hover:text-teal-400 transition-colors"
                        >
                          {copiedField === "chainId" ? (
                            <Check size={16} className="text-teal-400" />
                          ) : (
                            <Copy size={16} />
                          )}
                        </button>
                      </div>

                      {/* RPC */}
                      <div className="flex items-center justify-between py-2 border-b border-[#2a2a2a]">
                        <div className="flex-1 mr-3">
                          <p className="text-[#666] text-[10px] uppercase tracking-wider mb-0.5">
                            RPC
                          </p>
                          <p className="text-white text-xs font-mono break-all">
                            https://rpc.paysonow.com
                          </p>
                        </div>
                        <button
                          onClick={() => handleCopy("https://rpc.paysonow.com", "rpc")}
                          className="text-[#666] hover:text-teal-400 transition-colors flex-shrink-0"
                        >
                          {copiedField === "rpc" ? (
                            <Check size={16} className="text-teal-400" />
                          ) : (
                            <Copy size={16} />
                          )}
                        </button>
                      </div>

                      {/* Explorer */}
                      <div className="py-2 border-b border-[#2a2a2a]">
                        <p className="text-[#666] text-[10px] uppercase tracking-wider mb-0.5">
                          Explorer
                        </p>
                        <a
                          href="https://exp.paysonow.com"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-teal-400 hover:text-teal-300 text-xs font-mono inline-flex items-center gap-1 transition-colors"
                        >
                          https://exp.paysonow.com
                          <ExternalLink size={12} />
                        </a>
                      </div>

                      {/* Gas Token */}
                      <div className="flex items-center justify-between py-2">
                        <div className="flex-1 mr-3">
                          <p className="text-[#666] text-[10px] uppercase tracking-wider mb-0.5">
                            Gas Token
                          </p>
                          <p className="text-white text-sm font-mono">PUSD</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <p className="text-[#888] text-[10px] font-mono break-all flex-1">
                              0x20c0000000000000000000000000000000000000
                            </p>
                            <button
                              onClick={() => handleCopy("0x20c0000000000000000000000000000000000000", "gasToken")}
                              className="text-[#666] hover:text-teal-400 transition-colors flex-shrink-0"
                              title="Copy address"
                            >
                              {copiedField === "gasToken" ? (
                                <Check size={14} className="text-teal-400" />
                              ) : (
                                <Copy size={14} />
                              )}
                            </button>
                            <button
                              onClick={handleAddToken}
                              disabled={addingToken}
                              className="text-[#666] hover:text-teal-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0"
                              title="Add PUSD to MetaMask"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Add to Wallet - MetaMask Icon */}
                      <div className="pt-3 border-t border-[#2a2a2a]">
                        <button
                          onClick={handleAddChain}
                          disabled={addingChain}
                          className="flex items-center gap-2 text-[#888] hover:text-teal-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-xs"
                          title="Add PaysoNow to MetaMask"
                        >
                          {/* MetaMask Icon SVG */}
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 35 33"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            className="flex-shrink-0"
                          >
                            <path
                              d="M32.96 1l-13.14 9.72 2.45-5.76z"
                              fill="#E2761B"
                              stroke="#E2761B"
                              strokeWidth="0.25"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M2.61 1l13.02 9.81L13.27 4.96z"
                              fill="#E4761B"
                              stroke="#E4761B"
                              strokeWidth="0.25"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M28.29 23.53l-3.5 5.33 7.49 2.06 2.14-7.25z"
                              fill="#E4761B"
                              stroke="#E4761B"
                              strokeWidth="0.25"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M.75 23.67l2.13 7.25 7.47-2.06-3.48-5.33z"
                              fill="#E4761B"
                              stroke="#E4761B"
                              strokeWidth="0.25"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M10.03 14.41l-2.1 3.18 7.51.34-.27-8.07z"
                              fill="#E4761B"
                              stroke="#E4761B"
                              strokeWidth="0.25"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M25.14 14.41l-5.23-4.63-.18 8.15 7.51-.34z"
                              fill="#E4761B"
                              stroke="#E4761B"
                              strokeWidth="0.25"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M10.35 28.86l4.5-2.17-3.88-3.03z"
                              fill="#E4761B"
                              stroke="#E4761B"
                              strokeWidth="0.25"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M20.32 26.69l4.48 2.17-.61-5.2z"
                              fill="#E4761B"
                              stroke="#E4761B"
                              strokeWidth="0.25"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <span>{addingChain ? "Adding..." : "Add to MetaMask"}</span>
                        </button>
                        {chainError && (
                          <p className="text-red-400 text-[10px] mt-1">{chainError}</p>
                        )}
                        {tokenError && (
                          <p className="text-red-400 text-[10px] mt-1">{tokenError}</p>
                        )}
                      </div>
                    </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
