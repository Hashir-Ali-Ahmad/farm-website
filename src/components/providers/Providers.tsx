'use client';

import { SessionProvider, useSession, signOut } from 'next-auth/react';
import { CartProvider } from '@/context/CartContext';
import { useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

function SessionChecker({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    // Check for active session ban
    if (session?.user?.status === 'BANNED') {
      alert('Your account is banned kindly contact Administration');
      signOut({ callbackUrl: '/' });
    }

    // Protection logic for cross-tab logout
    const isProtectedRoute = window.location.pathname.startsWith('/admin') || 
                             window.location.pathname.startsWith('/profile');
    
    if (isProtectedRoute && session === null) {
      router.push('/login');
    }

    // Sync logout across tabs on visibility change
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // We don't need to manually fetch here because useSession handles revalidation
        // but checking the immediate state if it's already null
        if (isProtectedRoute && !session) {
           router.push('/login');
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Check for login error (redirected from server)
    const error = searchParams.get('error');
    if (error) {
      if (error === 'Your account is banned kindly contact Adminstration' || error === 'AccessDenied') {
         alert('Your account is banned kindly contact Administration');
      } else {
         alert(error);
      }
      // Clean up the URL
      router.replace('/');
    }

    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [session, searchParams, router]);

  return <>{children}</>;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <Suspense fallback={null}>
        <SessionChecker>
          <CartProvider>{children}</CartProvider>
        </SessionChecker>
      </Suspense>
    </SessionProvider>
  );
}
