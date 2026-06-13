import "./globals.css";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

export const metadata = {
  title: "VisualDrop - Offline File Transfer via QR Codes",
  description: "Transfer files, images, PDFs, ZIP archives, and text securely and completely offline between any two devices using an animated sequence of QR codes. No Wi-Fi, Bluetooth, or servers required.",
  robots: "index, follow",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <body className="min-h-full flex flex-col bg-slate-900 text-slate-100 antialiased selection:bg-blue-500/30 selection:text-blue-200">
        <Navbar />
        <main className="flex-grow relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
