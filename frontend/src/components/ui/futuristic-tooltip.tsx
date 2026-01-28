"use client"

import * as React from "react"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"
import { cn } from "../../lib/utils"

const TooltipProvider = TooltipPrimitive.Provider

const Tooltip = TooltipPrimitive.Root

const TooltipTrigger = TooltipPrimitive.Trigger

const TooltipPortal = TooltipPrimitive.Portal

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 8, ...props }, ref) => (
  <TooltipPortal>
    <TooltipPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      className={cn(
        "z-[9999] overflow-hidden rounded-lg border border-zinc-700/50 bg-zinc-950/95 backdrop-blur-md px-4 py-2 text-sm text-zinc-100 shadow-2xl",
        "relative",
        "before:absolute before:inset-0 before:rounded-lg before:bg-gradient-to-r before:from-[#FF5A48]/20 before:to-transparent before:opacity-50",
        "after:absolute after:inset-0 after:rounded-lg after:bg-gradient-to-br after:from-transparent after:via-zinc-800/30 after:to-zinc-900/50",
        "animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
        "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
        "origin-[--radix-tooltip-content-transform-origin]",
        className
      )}
      {...props}
    />
  </TooltipPortal>
))
TooltipContent.displayName = TooltipPrimitive.Content.displayName

// Enhanced Futuristic Tooltip with glow effects
const FuturisticTooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content> & {
    glowColor?: string
    showIcon?: boolean
    icon?: React.ReactNode
  }
>(
  (
    {
      className,
      sideOffset = 8,
      glowColor = "#FF5A48",
      showIcon = false,
      icon,
      children,
      ...props
    },
    ref
  ) => (
    <TooltipPortal>
      <TooltipPrimitive.Content
        ref={ref}
        sideOffset={sideOffset}
        className={cn(
          "z-[9999] overflow-hidden rounded-xl border border-zinc-800/20 bg-zinc-950/80 backdrop-blur-sm px-4 py-3 text-sm text-zinc-200 shadow-lg",
          "relative group",
          "before:absolute before:inset-0 before:rounded-xl before:bg-gradient-to-r before:from-[#FF5A48]/5 before:via-transparent before:to-[#FF5A48]/2",
          "after:absolute after:inset-0 after:rounded-xl after:bg-gradient-to-br after:from-transparent after:via-zinc-800/10 after:to-zinc-900/20",
          "animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
          "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
          "origin-[--radix-tooltip-content-transform-origin]",
          "hover:shadow-[0_0_15px_rgba(255,90,72,0.2)] transition-all duration-300",
          className
        )}
        style={{
          boxShadow: `0 0 10px ${glowColor}15, 0 4px 16px rgba(0,0,0,0.2)`,
        }}
        {...props}
      >
        <div className="relative z-10 flex items-center gap-2">
          {showIcon && icon && <div className="text-[#FF5A48] flex-shrink-0">{icon}</div>}
          <span className="font-medium">{children}</span>
        </div>
      </TooltipPrimitive.Content>
    </TooltipPortal>
  )
)
FuturisticTooltipContent.displayName = "FuturisticTooltipContent"

export {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  FuturisticTooltipContent,
  TooltipProvider,
  TooltipPortal,
}
