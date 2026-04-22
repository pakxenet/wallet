"use client"

import { useState } from "react"
import { Download, Send } from "lucide-react"
import ReceiveModal from "@/components/receive-modal"
import SendModal from "@/components/send-modal"

export default function WalletBottomBar() {
  const [receiveOpen, setReceiveOpen] = useState(false)
  const [sendOpen, setSendOpen] = useState(false)

  return (
    <>
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-sm px-6 pb-8 pt-2">
        {/* Pill container */}
        <div className="flex items-center justify-around bg-[#161616] border border-[#2a2a2a] rounded-full px-8 py-4 shadow-2xl shadow-black/60 backdrop-blur-sm">
          {/* Receive */}
          <button
            onClick={() => setReceiveOpen(true)}
            className="flex flex-col items-center gap-1.5 group"
          >
            <div className="w-10 h-10 flex items-center justify-center rounded-full bg-[#1f1f1f] group-hover:bg-[#2a2a2a] border border-[#333] transition-colors">
              <Download size={18} strokeWidth={1.5} className="text-[#aaa] group-hover:text-white transition-colors" />
            </div>
            <span className="text-[#666] text-xs tracking-wide group-hover:text-[#999] transition-colors font-light">
              Receive
            </span>
          </button>

          {/* Divider */}
          <div className="w-px h-8 bg-[#2a2a2a]" />

          {/* Send */}
          <button
            onClick={() => setSendOpen(true)}
            className="flex flex-col items-center gap-1.5 group"
          >
            <div className="w-10 h-10 flex items-center justify-center rounded-full bg-[#1f1f1f] group-hover:bg-[#2a2a2a] border border-[#333] transition-colors">
              <Send size={18} strokeWidth={1.5} className="text-[#aaa] group-hover:text-white transition-colors" />
            </div>
            <span className="text-[#666] text-xs tracking-wide group-hover:text-[#999] transition-colors font-light">
              Send
            </span>
          </button>
        </div>
      </div>

      <ReceiveModal open={receiveOpen} onClose={() => setReceiveOpen(false)} />
      <SendModal open={sendOpen} onClose={() => setSendOpen(false)} />
    </>
  )
}
