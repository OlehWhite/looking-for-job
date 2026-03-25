import "./globals.css";
import { APP } from "@/lib/appConfig";

export const metadata = {
  title: APP.pageTitle,
  description: "Job search dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body className="min-h-screen bg-zinc-950 text-zinc-100">{children}</body>
    </html>
  );
}

