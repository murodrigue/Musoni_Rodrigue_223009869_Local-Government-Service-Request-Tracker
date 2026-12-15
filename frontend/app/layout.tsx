import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Local Government Service Request Tracker",
  description: "A digital platform for submitting and tracking local government service requests.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
