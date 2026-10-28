"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type Student = {
  studentId: number;
  studentNumber: string;
  firstName: string;
  lastName: string;
  nicNo: string;
  email: string;
  tpNumber: string;
};

type StudentPage = {
  content: Student[];
  totalElements: number;
  totalPages: number;
  number: number;
};

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [keyword, setKeyword] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalStudents, setTotalStudents] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        keyword: search,
        page: String(page),
        size: "10",
      });

      const response = await fetch(
        `http://localhost:8080/api/students/search?${params}`
      );

      if (!response.ok) {
        throw new Error("Failed to load students");
      }

      const data: StudentPage = await response.json();

      setStudents(data.content);
      setTotalPages(data.totalPages);
      setTotalStudents(data.totalElements);
    } catch {
      setError("Cannot load students. Check backend connection.");
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    void loadStudents();
  }, [loadStudents]);

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(0);
    setSearch(keyword);
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-indigo-950 px-8 py-6 text-white">
        <h1 className="text-3xl font-bold">Applebay Institute</h1>
        <p className="text-indigo-200">Student Management System</p>
      </header>

      <main className="mx-auto max-w-7xl p-8">
        <Link
          href="/"
          className="mb-6 inline-block text-indigo-700 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <h2 className="text-3xl font-bold">Students Management</h2>

        <p className="mt-2 text-slate-500">
          Search and view registered students
        </p>

        <form
          onSubmit={handleSearch}
          className="mt-8 flex flex-wrap gap-3"
        >
          <input
            type="text"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Search name, NIC, email or student number"
            className="min-w-64 flex-1 rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-indigo-600"
          />

          <button
            type="submit"
            className="rounded-lg bg-indigo-700 px-6 py-3 font-semibold text-white hover:bg-indigo-800"
          >
            Search
          </button>
        </form>

        {error && (
          <div className="mt-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <h3 className="text-lg font-semibold">
              Registered Students ({totalStudents})
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-4">Student Number</th>
                  <th className="p-4">Name</th>
                  <th className="p-4">NIC</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Phone</th>
                </tr>
              </thead>

              <tbody>
                {students.map((student) => (
                  <tr
                    key={student.studentId}
                    className="border-t border-slate-100"
                  >
                    <td className="p-4 font-medium text-indigo-700">
                      {student.studentNumber}
                    </td>
                    <td className="p-4">
                      {student.firstName} {student.lastName}
                    </td>
                    <td className="p-4">{student.nicNo}</td>
                    <td className="p-4">{student.email}</td>
                    <td className="p-4">{student.tpNumber}</td>
                  </tr>
                ))}

                {!loading && students.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="p-8 text-center text-slate-500"
                    >
                      No students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {loading && (
            <p className="p-5 text-center text-slate-500">
              Loading students...
            </p>
          )}

          <div className="flex items-center justify-between border-t border-slate-200 p-5">
            <span className="text-sm text-slate-500">
              Page {totalPages === 0 ? 0 : page + 1} of {totalPages}
            </span>

            <div className="flex gap-3">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0 || loading}
                className="rounded-lg border border-slate-300 px-4 py-2 disabled:opacity-40"
              >
                Previous
              </button>

              <button
                onClick={() =>
                  setPage((p) => Math.min(totalPages - 1, p + 1))
                }
                disabled={page >= totalPages - 1 || loading}
                className="rounded-lg bg-indigo-700 px-4 py-2 text-white disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
