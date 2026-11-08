import type { Metadata } from "next";
import { Band, ButtonLink } from "@/components/deck/primitives";

export const metadata: Metadata = {
  title: "Page not found | GN Labs",
};

export default function NotFound() {
  return (
    <Band
      theme="dark"
      headingLevel="h1"
      id="not-found"
      eyebrow="Error 404"
      title="Page not found"
      intro="The page you are looking for does not exist or has been moved."
      actions={<ButtonLink href="/">Back to home</ButtonLink>}
      className="min-h-[70vh]"
    />
  );
}
