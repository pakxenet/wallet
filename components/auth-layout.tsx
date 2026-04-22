"use client"

import Image from "next/image"

interface AuthLayoutProps {
  children: React.ReactNode
  title: string
  subtitle?: string
}

export default function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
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
          <div className="text-center mb-10">
            <h1 className="text-2xl font-semibold text-white mb-2">{title}</h1>
            {subtitle && <p className="text-[#888] text-sm">{subtitle}</p>}
          </div>

          {children}
        </main>
      </div>
    </div>
  )
}
