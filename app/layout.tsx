 import type { Metadata } from "next";
 import "./globals.css";
 import { AuthProvider } from "@/contexts/AuthContext";
 import { ThemeProvider } from 'next-themes';

 export const metadata: Metadata = {
   title: "POS Laundry",
  description: "Sistem Point of Sales untuk bisnis laundry",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
 }>) {
   return (
     <html lang="id" className="h-full antialiased" suppressHydrationWarning>
       <body className="min-h-full flex flex-col">
         <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
           <AuthProvider>{children}</AuthProvider>
         </ThemeProvider>
       </body>
     </html>
   );
}
