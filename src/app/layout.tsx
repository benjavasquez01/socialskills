import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ClearTalk — Practica hablar mejor",
  description:
    "Tu entrenador diario de comunicacion oral. Habla, recibe feedback y mejora en el segundo intento.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#3f6cff",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        <div className="app-shell">{children}</div>
      </body>
    </html>
  );
}
