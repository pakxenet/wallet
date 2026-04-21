"use client"

import Image from "next/image"
import { AlignRight } from "lucide-react"

export default function WalletHeader() {
  return (
    <header className="flex items-center justify-between px-5 pt-6 pb-4">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <Image
          src="/logo.svg"
          alt="PaysoNow"
          width={140}
          height={36}
          className="h-9 w-auto"
          priority
        />
      </div>

      {/* Menu icon */}
      <button
        aria-label="Open menu"
        className="text-[#555] hover:text-[#888] transition-colors p-1"
      >
        <AlignRight size={24} strokeWidth={1.5} />
      </button>
    </header>
  )
}
