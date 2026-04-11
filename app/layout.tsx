import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/providers/theme/ThemeProvider';
import Header from '@/components/navigation';
import ClientProvider from '@/components/providers/session/ClientProvider';
import FirebaseAuthProvider from '@/components/providers/firebase/FirebaseAuthProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'TC Blinks Emporium',
  description: 'Your one stop shop for your trendy wears and accessories.',
};

/**
 * Root Layout for the application.
 * Wraps the entire application with necessary global providers:
 * - ClientProvider: NextAuth session management.
 * - FirebaseAuthProvider: Syncs Firebase Auth with NextAuth.
 * - ThemeProvider: Handles dark/light mode switching.
 * 
 * Also includes the global Navigation Header and applies the selected font.
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - The page content rendered by the router.
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClientProvider>
      <html lang="en" suppressHydrationWarning>
        <body className="flex flex-col min-h-screen dark:bg-[#0d1723]">
          <FirebaseAuthProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="system"
              enableSystem
              disableTransitionOnChange
            >
              <Header />
              {children}
            </ThemeProvider>
          </FirebaseAuthProvider>
        </body>
      </html>
    </ClientProvider>
  );
}
