import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/components/plate/lib/utils';

// Copied from gt-cloud's packages/ui/src/components/ui/badge.tsx. The sign-in
// form's Last used badge reads the emphasis variant.
const badgeVariants = cva(
  'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-hidden',
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground hover:bg-primary/80 border-transparent',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/80 border-transparent',
        destructive:
          'bg-destructive text-destructive-foreground hover:bg-destructive/80 border-transparent',
        success:
          'bg-status-success text-status-success-foreground hover:bg-status-success/80 border-transparent',
        warning:
          'bg-status-warning-background text-status-warning border-status-warning-border',
        outline: 'text-foreground',
        emphasis: 'border-emphasis/30 bg-emphasis/12 text-emphasis',
        outlinePrimary: 'border-emphasis text-emphasis',
        outlineForeground: 'border-foreground text-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export type BadgeProps = React.HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof badgeVariants>;

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
