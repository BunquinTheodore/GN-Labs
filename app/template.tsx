// Remounts on every navigation, which replays the page-enter animation.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="gn-page">{children}</div>;
}
