import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Applebay Institute | Student Management System",
  description: "Applebay Institute Student Management System",
};

const navigation = [
  { name: "Dashboard", href: "/" },
  { name: "Students", href: "/students" },
  { name: "Register Student", href: "/register" },
  { name: "Courses", href: "/courses" },
  { name: "Batches", href: "/batches" },
  { name: "Enrollments", href: "/enrollments" },
  { name: "Attendance", href: "/attendance" },
  { name: "Payments", href: "/payments" },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-100 text-slate-900">
        {/* Shared Header */}
        <header className="bg-indigo-950 px-6 py-6 text-white shadow-lg">
          <div className="mx-auto max-w-7xl">
            <h1 className="text-3xl font-bold">
              Applebay Institute
            </h1>

            <p className="mt-1 text-indigo-200">
              Student Management System
            </p>

            {/* Shared Navigation */}
            <nav className="mt-6 flex flex-wrap gap-3">
              {navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg bg-indigo-900 px-4 py-2 text-sm font-medium text-indigo-100 transition hover:bg-indigo-600 hover:text-white"
                >
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        {/* Page Content */}
        <main>{children}</main>
      </body>
    </html>
  );
}
