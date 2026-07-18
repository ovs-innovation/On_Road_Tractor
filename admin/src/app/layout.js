import "./globals.css";
import { AdminAuthProvider } from "../context/AdminAuthContext";

export const metadata = {
  title: "ON ROAD TRACTOR",
  description: "Enterprise administration board to manage inventories, dealer connections, blogs, news, and enquiries.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/images/logo.png" />
      </head>
      <body className="min-h-screen bg-slate-50 text-gray-800 antialiased">
        <AdminAuthProvider>
          {children}
        </AdminAuthProvider>
      </body>
    </html>
  );
}
