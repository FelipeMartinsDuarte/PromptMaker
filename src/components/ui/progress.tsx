"use client"

import * as React from "react"
import * as ProgressPrimitive from "@radix-ui/react-progress"

import { cn } from "@/lib/utils"

const Progress = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>
>(({ className, value, ...props }, ref) => {
  const isVertical = props.orientation === 'vertical';
  const style = isVertical
    ? { transform: `translateY(${100 - (value || 0)}%)` }
    : { transform: `translateX(-${100 - (value || 0)}%)` };

  return (
    <ProgressPrimitive.Root
      ref={ref}
      className={cn(
        "relative w-full overflow-hidden rounded-full bg-secondary",
        isVertical ? "h-full w-4" : "h-4 w-full",
        className
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className={cn(
            "h-full w-full flex-1 bg-primary transition-all",
            isVertical ? 'absolute bottom-0' : ''
        )}
        style={style}
      />
    </ProgressPrimitive.Root>
  )
})
Progress.displayName = ProgressPrimitive.Root.displayName

export { Progress }
