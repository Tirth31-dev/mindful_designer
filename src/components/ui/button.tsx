import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex min-h-11 items-center justify-center gap-2.5 border text-xs font-medium tracking-[0.14em] uppercase transition-[background-color,color,border-color,transform] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "border-obsidian bg-obsidian px-7 text-ivory hover:border-gold hover:bg-gold hover:text-obsidian",
        inverse:
          "border-ivory bg-ivory px-7 text-obsidian hover:border-gold hover:bg-gold hover:text-obsidian",
        outline:
          "border-foreground/30 bg-transparent px-7 text-foreground hover:border-obsidian hover:bg-obsidian hover:text-ivory",
        "outline-light":
          "border-ivory/30 bg-transparent px-7 text-ivory hover:border-gold hover:bg-ivory hover:text-obsidian",
        ghost: "border-transparent bg-transparent px-3 text-current hover:text-gold",
        icon: "size-11 border-border bg-transparent p-0 text-current hover:border-obsidian hover:bg-obsidian hover:text-ivory",
      },
      size: {
        default: "h-12",
        small: "h-10 min-h-10 px-4 text-[11px]",
        icon: "size-11 min-h-11 p-0",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  },
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
