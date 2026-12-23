"use client";

import type { ComponentProps } from "react";
import { usePathname } from "next/navigation";
import { ButtonLink } from "@/components/deck/primitives";

/** "Get my free plan". On the plan's own page it goes to the form there, not back up to the top. */
export function PlanLink(props: Omit<ComponentProps<typeof ButtonLink>, "href">) {
  const here = usePathname() === "/assessment";
  return <ButtonLink href={here ? "#assessment" : "/assessment"} {...props} />;
}
