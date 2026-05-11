import { Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
});

export const metadata = {
  title: "خريطة الإسكندرية التفاعلية",
  description: "اكتشف معالم الإسكندرية العريقة من خلال خريطتنا الذكية",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${cairo.variable} font-cairo antialiased bg-slate-950 text-slate-50`}>
        {children}
      </body>
    </html>
  );
}
