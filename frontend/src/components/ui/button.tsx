import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'sheen inline-flex max-w-full items-center justify-center gap-2 text-center leading-snug rounded-2xl font-heading font-extrabold transition-all select-none cursor-pointer hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0038A8] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary:
          'bg-[#0038A8] text-white border-2 border-[#002B80] border-b-4 hover:bg-[#002B80] active:translate-y-[2px] active:border-b-2',
        secondary:
          'bg-white text-slate-800 border-2 border-[#E7E0CC] border-b-4 hover:bg-[#FFFDF6] hover:border-[#D9CFB2] active:translate-y-[2px] active:border-b-2',
        success:
          'bg-[#16A34A] text-white border-2 border-[#15803D] border-b-4 hover:bg-[#15803D] active:translate-y-[2px] active:border-b-2',
        danger:
          'bg-[#CE1126] text-white border-2 border-[#9F0D1D] border-b-4 hover:bg-[#B50F21] active:translate-y-[2px] active:border-b-2',
        gold:
          'bg-[#FCD116] text-slate-950 border-2 border-[#D97706] border-b-4 hover:bg-[#FACC15] active:translate-y-[2px] active:border-b-2',
        ghost:
          'bg-transparent text-slate-600 hover:bg-[#FFF1C2]/60 hover:text-slate-900 border-2 border-transparent shadow-none hover:translate-y-0',
      },
      size: {
        default: 'min-h-[48px] px-4 py-2.5 text-sm sm:min-h-[50px] sm:px-6 sm:text-base',
        sm: 'min-h-[40px] px-3.5 py-2 text-xs sm:min-h-[42px] sm:px-4 sm:text-sm rounded-xl',
        lg: 'min-h-[52px] px-5 py-3 text-base sm:min-h-[56px] sm:px-8 sm:text-lg',
        icon: 'min-h-[44px] min-w-[44px] sm:min-h-[48px] sm:min-w-[48px] p-2.5 shrink-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';

export { buttonVariants };
