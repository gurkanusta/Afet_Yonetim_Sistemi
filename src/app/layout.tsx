import type { Metadata, Viewport } from "next";
import { Toaster } from "react-hot-toast";
import "leaflet/dist/leaflet.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Afet Yönetim Sistemi",
  description:
    "Vatandaş bildirimleri, yardım koordinasyonu ve afet yönetimi için merkezi platform",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1D4ED8",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>
        {children}
        {/* Toast'lar tüm uygulamada erişilebilir olsun diye root'a yerleştirilir. */}
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: { fontFamily: "Inter, sans-serif" },
          }}
        />
      </body>
    </html>
  );
}
