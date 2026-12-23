import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-none border border-transparent font-ui text-[0.75rem] font-bold tracking-[0.14em] whitespace-nowrap uppercase cursor-pointer transition-[color,border-color,scale,opacity] duration-200 ease-out select-none [&_svg]:transition-transform [&_svg]:duration-300 [&_svg]:ease-out hover:[&_svg.lucide-arrow-right]:translate-x-1.5 hover:[&_svg.lucide-arrow-left]:-translate-x-1.5 hover:[&_svg.lucide-arrow-down]:translate-y-1 active:not-aria-[haspopup]:scale-[0.97] active:duration-0 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // Solid logo lime (black inside a lime .deck-invert box). Hover
        // turns it into an outline, the same way the deck inverts boxes.
        // The change slides in as a fill: see .gn-fill in globals.css.
        default:
          "gn-fill gn-primary border-primary bg-primary text-primary-foreground [--gn-fill:var(--ink)] hover:border-mist hover:text-mist active:border-mist active:text-mist",
        outline:
          "gn-fill border-mist bg-transparent text-mist [--gn-fill:var(--mist)] hover:text-ink active:text-ink aria-expanded:bg-mist aria-expanded:text-ink",
        secondary:
          "border-glass-border bg-glass-strong text-mist hover:border-mist aria-expanded:border-mist",
        ghost: "text-mist hover:bg-glass-strong aria-expanded:bg-glass-strong",
        destructive: "border-destructive bg-transparent text-destructive hover:bg-destructive hover:text-ink",
        link: "text-mist underline underline-offset-4 hover:no-underline",
      },
      size: {
        default: "h-11 gap-2 px-5",
        xs: "h-7 gap-1 px-2.5 text-[0.65rem] [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 px-4 text-[0.7rem] pointer-coarse:h-11 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 gap-2.5 px-7",
        icon: "size-10",
        "icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
