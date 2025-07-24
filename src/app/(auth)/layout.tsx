
import AppHeader from '@/components/app-header';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AppHeader />
      <main className="flex grow items-center justify-center py-12 sm:px-6 lg:px-8">
        {children}
      </main>
    </>
  );
}
