import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Star Gazer Defense',
  description: 'Face-controlled Space Shooter',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full w-full overflow-hidden">
      <body className={`${inter.className} h-full w-full overflow-hidden m-0 p-0 bg-black`}>
        {children}
      </body>
    </html>
  );
}
