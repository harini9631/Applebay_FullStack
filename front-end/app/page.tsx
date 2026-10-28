"use client";

import { useEffect, useState } from "react";

type DashboardData = {
  totalStudents: number;
  totalCourses: number;
  activeCourses: number;
  totalBatches: number;
  totalEnrollments: number;
  totalPayments: number;
};

export default function Home() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost:8080/api/dashboard")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load dashboard");
        }
        return response.json();
      })
      .then((result: DashboardData) => setData(result))
      .catch(() => setError("Cannot connect to backend"));
  }, []);

  const cards = [
    {
      title: "Total Students",
      value: data?.totalStudents ?? "...",
      icon: "🎓",
    },
    {
      title: "Total Courses",
      value: data?.totalCourses ?? "...",
      icon: "📚",
    },
    {
      title: "Active Courses",
      value: data?.activeCourses ?? "...",
      icon: "✅",
    },
    {
      title: "Total Batches",
      value: data?.totalBatches ?? "...",
      icon: "🗓️",
    },
    {
      title: "Total Enrollments",
      value: data?.totalEnrollments ?? "...",
      icon: "📝",
    },
    {
      title: "Total Payments",
      value: data
        ? `Rs. ${data.totalPayments.toLocaleString()}`
        : "...",
      icon: "💰",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <main className="mx-auto max-w-7xl p-8">
        <h2 className="mb-2 text-3xl font-bold">
          Dashboard
        </h2>

        <p className="mb-8 text-slate-500">
          Institute overview and statistics
        </p>

        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-5 text-4xl">
                {card.icon}
              </div>

              <p className="text-sm font-medium text-slate-500">
                {card.title}
              </p>

              <h3 className="mt-2 text-3xl font-bold text-indigo-950">
                {card.value}
              </h3>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
