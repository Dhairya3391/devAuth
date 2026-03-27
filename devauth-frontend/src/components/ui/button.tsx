import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-black text-seasalt hover:bg-davys-gray",
        destructive:
          "bg-red-500 text-slate-50 hover:bg-red-500/90 dark:bg-red-900 dark:text-slate-50 dark:hover:bg-red-900/90",
        outline:
          "border border-davys-gray bg-seasalt hover:bg-rose-quartz hover:text-black dark:bg-eerie-black dark:hover:bg-rose-quartz dark:hover:text-black",
        secondary:
          "bg-rose-quartz text-black hover:bg-davys-gray dark:bg-rose-quartz dark:text-black dark:hover:bg-davys-gray",
        ghost: "hover:bg-rose-quartz hover:text-black dark:hover:bg-rose-quartz dark:hover:text-black",
        link: "text-black underline-offset-4 hover:underline dark:text-seasalt",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
  VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const mergedClassName = cn(buttonVariants({ variant, size, className }))

    if (asChild) {
      return (
        <Slot
          className={mergedClassName}
          {...(props as React.ComponentPropsWithoutRef<typeof Slot>)}
        />
      )
    }

    return (
      <button className={mergedClassName} ref={ref} {...props} />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }