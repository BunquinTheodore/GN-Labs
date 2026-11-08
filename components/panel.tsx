import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Outlined square container (a deck box without the centered layout). */
export function Panel({
  className,
  children,
  as: Tag = "div",
}: {
  className?: string;
  children: ReactNode;
  as?: "div" | "article" | "section";
}) {
  return <Tag className={cn("deck-box p-6 sm:p-9", className)}>{children}</Tag>;
}
