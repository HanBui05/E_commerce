// A template remounts on every route change (unlike the layout), so each new page fades in.
// Not React <ViewTransition>: that freezes the old screen until the new page's images load.
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <div className="animate-page-in">{children}</div>
}
