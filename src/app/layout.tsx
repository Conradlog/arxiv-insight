import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ArXiv Insight - Esplora i Paper Scientifici",
  description: "Dashboard avanzata per esplorare e scoprire paper scientifici da ArXiv.org",
  keywords: ["ArXiv", "paper scientifici", "ricerca", "AI", "machine learning"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it">
      <body className={`${inter.className} bg-gray-50 text-gray-900 antialiased`}>
        <Header />
        <main className="min-h-screen">
          {children}
        </main>
        <footer className="bg-white border-t border-gray-200 py-8 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center text-sm text-gray-500">
              <p>ArXiv Insight - I dati provengono da ArXiv.org</p>
              <p className="mt-1">
                Questo progetto non è affiliato con Cornell University o ArXiv.
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
