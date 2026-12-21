import * as React from 'react';
import { cn } from '@/lib/utils';

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('rounded-3xl border-2 border-[#E7E0CC] bg-white text-slate-900', className)}
      {...props}
    />
  ),
);
Card.displayName = 'Card';
