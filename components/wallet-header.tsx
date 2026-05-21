"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { AlignRight, ArrowLeftRight, Settings, LogOut, Info } from "lucide-react"
import pb from "@/lib/pocketbase"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function WalletHeader() {
  const router = useRouter()

  function handleLogout() {
    pb.authStore.clear()
    router.replace("/login")
  }

  return (
    <header className="flex items-center justify-between px-5 pt-6 pb-4">
      {/* Logo */}
      <div 
        className="flex items-center gap-2 cursor-pointer" 
        onClick={() => router.push("/")}
      >
        <Image
          src="/logo.svg"
          alt="PaysoNow"
          width={140}
          height={36}
          className="h-9 w-auto"
          priority
        />
      </div>

      {/* Dropdown menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            aria-label="Open menu"
            className="text-[#555] hover:text-[#888] transition-colors p-1 outline-none"
          >
            <AlignRight size={24} strokeWidth={1.5} />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-44 bg-[#141414] border-[#2a2a2a] text-[#cccccc]"
        >
          <DropdownMenuItem
            onClick={() => router.push("/about")}
            className="gap-3 text-[#ccc] cursor-pointer hover:text-white"
          >
            <Info size={15} strokeWidth={1.5} />
            About
          </DropdownMenuItem>
          <DropdownMenuSeparator className="bg-[#2a2a2a]" />
          <DropdownMenuItem
            onClick={() => router.push("/transactions")}
            className="gap-3 text-[#ccc] cursor-pointer hover:text-white"
          >
            <ArrowLeftRight size={15} strokeWidth={1.5} />
            Transactions
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => router.push("/settings")}
            className="gap-3 text-[#ccc] cursor-pointer hover:text-white"
          >
            <Settings size={15} strokeWidth={1.5} />
            Settings
          </DropdownMenuItem>
          <DropdownMenuSeparator className="bg-[#2a2a2a]" />
          <DropdownMenuItem
            onClick={handleLogout}
            className="gap-3 text-red-400 focus:text-red-400 focus:bg-red-500/10 cursor-pointer"
          >
            <LogOut size={15} strokeWidth={1.5} />
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
