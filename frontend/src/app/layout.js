import "./globals.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import CompareDrawer from "../components/CompareDrawer";
import { AuthProvider } from "../context/AuthContext";
import { WishlistProvider } from "../context/WishlistContext";
import { CompareProvider } from "../context/CompareContext";

export const metadata = {
  title: "ON ROAD TRACTOR",
  description: "Find complete details of Mahindra, John Deere, Swaraj, and Sonalika tractors. View on-road prices, compute EMIs, check local dealers, and apply for financing and insurance.",
  keywords: "tractor junction, on road tractor price, compare tractors, swaraj, john deere, mahindra, sonalika, tractor loan, tractor emi",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/images/logo.png" />
      </head>
      <body className="min-h-screen flex flex-col bg-slate-50 text-gray-800 antialiased">
        <AuthProvider>
          <WishlistProvider>
            <CompareProvider>
              <Header />
              <main className="flex-grow">
                {children}
              </main>
              <CompareDrawer />
              <Footer />
            </CompareProvider>
          </WishlistProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
