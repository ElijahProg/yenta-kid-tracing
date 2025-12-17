"use client"

import type React from "react"

interface SimpleButtonProps {
  onClick?: () => void
  disabled?: boolean
  variant?: "primary" | "outline"
  children: React.ReactNode
  className?: string
}

export function SimpleButton({ onClick, disabled, variant = "primary", children, className = "" }: SimpleButtonProps) {
  const baseStyles =
    "px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center gap-2 justify-center"
  const variantStyles = {
    primary: "bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed",
    outline:
      "border-2 border-purple-600 text-purple-600 bg-white hover:bg-purple-50 disabled:opacity-50 disabled:cursor-not-allowed",
  }

  return (
    <button onClick={onClick} disabled={disabled} className={`${baseStyles} ${variantStyles[variant]} ${className}`}>
      {children}
    </button>
  )
}
