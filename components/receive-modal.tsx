"use client"

import { useState, useEffect } from "react"
import { Copy, Check, X } from "lucide-react"
import QRCode from "react-qr-code"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface ReceiveModalProps {
  open: boolean
  onClose: () => void
}

export default function ReceiveModal({ open, onClose }: ReceiveModalProps) {
  const [wallet, setWallet] = useState<string>("")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (open) {
      const stored = localStorage.getItem("paysonow_wallet") ?? ""
      setWallet(stored)
    }
  }, [open])

  function handleCopy() {
    if (!wallet) return
    navigator.clipboard.writeText(wallet).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const shortWallet = wallet
    ? `${wallet.slice(0, 8)}...${wallet.slice(-6)}`
    : ""

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-xs w-full bg-[#111] border-[#2a2a2a] text-white rounded-2xl p-0 overflow-hidden">
        {/* Custom close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#555] hover:text-[#aaa] transition-colors z-10"
          aria-label="Close"
        >
          <X size={20} />
        </button>

        <DialogHeader className="px-6 pt-6 pb-4 border-b border-[#1f1f1f]">
          <DialogTitle className="text-base font-medium text-white text-center">
            Receive
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center gap-6 px-6 py-8">
          {wallet ? (
            <>
              {/* QR Code */}
              <div className="p-4 bg-white rounded-2xl">
                <QRCode
                  value={wallet}
                  size={180}
                  bgColor="#ffffff"
                  fgColor="#0a0a0a"
                />
              </div>

              {/* Wallet address */}
              <div className="w-full flex flex-col items-center gap-2">
                <p className="text-[#666] text-xs tracking-widest uppercase">
                  Wallet Address
                </p>
                <p className="text-[#ccc] text-sm font-mono break-all text-center leading-relaxed">
                  {wallet}
                </p>
              </div>

              {/* Copy button */}
              <button
                onClick={handleCopy}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1a1a1a] border border-[#2a2a2a] hover:border-teal-500/50 hover:bg-[#1f2a28] transition-all text-sm text-[#aaa] hover:text-white"
              >
                {copied ? (
                  <>
                    <Check size={15} className="text-teal-400" />
                    <span className="text-teal-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={15} />
                    Copy address
                  </>
                )}
              </button>
            </>
          ) : (
            <p className="text-[#666] text-sm text-center py-8">
              No wallet address found.
              <br />
              Please contact support.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
