import { SiteNav } from '@/components/SiteNav';

/** Every portal page (sign-in and signed-in) sits under the site header. */
export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-fg">
      <SiteNav />
      {children}
    </div>
  );
}
