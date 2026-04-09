import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive transition-[color,box-shadow] overflow-hidden',
  {
    variants: {
      variant: {
        // ACTIVE
        active:
          'border border-gray-300 bg-white text-black',

        // INACTIVE
        inactive:
          'border border-gray-400 bg-gray-200 text-black',

        // HOLD BY IT
        hold:
          'border border-yellow-500 bg-yellow-300 text-black',

        // IDLE & READY TO DEPLOY
        idle:
          'border border-blue-500 bg-blue-300 text-black',

        // BROKEN / LOST
        broken:
          'border border-red-700 bg-red-600 text-white',

        // FOR CUSTOMER
        customer:
          'border border-green-600 bg-green-400 text-black',

        // fallback default
        default:
          'border border-gray-300 bg-white text-black',

        // original shadcn variants (kept if needed)
        secondary:
          'border-transparent bg-secondary text-secondary-foreground',
        destructive:
          'border-transparent bg-destructive text-white dark:bg-destructive/60',
        outline:
          'text-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'span'

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
