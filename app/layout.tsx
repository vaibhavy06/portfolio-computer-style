import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vaibhav Yadav — Interactive Developer Universe",
  description:
    "Building things at the intersection of intelligence and engineering. A retro Macintosh-inspired interactive portfolio: projects, research lab, terminal, library, music and arcade.",
  openGraph: {
    title: "Vaibhav Yadav — Interactive Developer Universe",
    description:
      "Computer Science student. Software developer. AI/ML enthusiast. Researching tomorrow's computing.",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "Vaibhav Yadav — Developer Universe" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
