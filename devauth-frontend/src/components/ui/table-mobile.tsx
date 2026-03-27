import * as React from "react"
import { cn } from "@/lib/utils"

interface MobileTableProps {
  children: React.ReactNode
  className?: string
}

const MobileTable = React.forwardRef<HTMLDivElement, MobileTableProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("block md:hidden", className)}
      {...props}
    />
  )
)
MobileTable.displayName = "MobileTable"

interface MobileTableCardProps {
  children: React.ReactNode
  className?: string
}

const MobileTableCard = React.forwardRef<HTMLDivElement, MobileTableCardProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("bg-white dark:bg-eerie-black rounded-lg border border-davys-gray p-4 mb-4 shadow-sm", className)}
      {...props}
    />
  )
)
MobileTableCard.displayName = "MobileTableCard"

interface MobileTableHeaderProps {
  children: React.ReactNode
  className?: string
}

const MobileTableHeader = React.forwardRef<HTMLDivElement, MobileTableHeaderProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("font-bold text-lg text-black dark:text-seasalt mb-2", className)}
      {...props}
    />
  )
)
MobileTableHeader.displayName = "MobileTableHeader"

interface MobileTableCellProps {
  label: string
  children: React.ReactNode
  className?: string
}

const MobileTableCell = React.forwardRef<HTMLDivElement, MobileTableCellProps>(
  ({ label, className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("mb-2 last:mb-0", className)}
      {...props}
    >
      <span className="font-medium text-davys-gray dark:text-rose-quartz mr-2">
        {label}:
      </span>
      <span className="text-black dark:text-seasalt">
        {props.children}
      </span>
    </div>
  )
)
MobileTableCell.displayName = "MobileTableCell"

export {
  MobileTable,
  MobileTableCard,
  MobileTableHeader,
  MobileTableCell,
}