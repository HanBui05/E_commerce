import { BackButton } from '@/components/BackButton'

// A template remounts on every route change (unlike the layout), so each new page fades in.
// Not React <ViewTransition>: that freezes the old screen until the new page's images load.
// The back button lives here, not in the layout, so the page Next scrolls to on navigation
// starts with it (otherwise it ends up hidden above the top edge).
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return (
    <div className="animate-page-in">
      <div className="mx-auto max-w-[1320px] px-4 pt-5 empty:hidden sm:px-6 lg:px-8">
        <BackButton roots={['/']} />
      </div>
      {children}
    </div>
  )
}
