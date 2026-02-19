import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Baccanalle | Sign In",
  description: "Internal Baccanalle access portal",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
