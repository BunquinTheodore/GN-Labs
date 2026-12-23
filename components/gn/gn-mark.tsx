import Image from "next/image";
import "./gn-mark.css";

interface GnMarkProps {
  /** Pass "" when the name is written next to the mark. */
  alt?: string;
  /** Set the height here (for example "h-10"); the width follows the artwork. */
  className?: string;
  priority?: boolean;
}

/** The GN master logo. The same component ships on all five GN sites; only the file and the name differ. */
export function GnMark({ alt = "GN Labs", className = "", priority = false }: GnMarkProps) {
  return <Image src="/brand/gn-labs.svg" alt={alt} width={1834} height={1345} priority={priority} className={`gn-mark ${className}`} />;
}
