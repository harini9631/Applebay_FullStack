"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";

const API = "http://localhost:8080/api";

type Enrollment = {
  enrollmentId: number;
  student: {
    studentId: number;
    firstName: string;
    lastName: string;
  };
  course: {
    courseId: number;
    courseCode: string;
    courseName: string;
  };
  batch: {
    batchId: number;
    batchCode: string;
  };
};

type Attendance = {
  attendanceId: number;
  enrollment: Enrollment;
  attendanceDate: string;
  status: string;
};

type Eligibility = Record<string, unknown>;

function todayDate() {
  const now = new Date();
  const local = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000
  );
  return local.toISOString().slice(0, 10);
}

export default function AttendancePage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [records, setRecords] = useState<Attendance[]>([]);

  const [enrollmentId, setEnrollmentId] = useState("");
  const [attendanceDate, setAttendanceDate] = useState(todayDate());
  const [status, setStatus] = useState("PRESENT");

  const [eligibility, setEligibility] = useState<Eligibility | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);

    try {
      const [enrollmentsResponse, attendanceResponse] =
        await Promise.all([
          fetch(`${API}/enrollments`),
          fetch(`${API}/attendance`),
        ]);

      if (!enrollmentsResponse.ok || !attendanceResponse.ok) {
        throw new Error("Unable to load attendance data.");
      }

      const enrollmentData: Enrollment[] =
        await enrollmentsResponse.json();

      const attendanceData: Attendance[] =
        await attendanceResponse.json();

      setEnrollments(enrollmentData);
      setRecords(attendanceData);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Backend connection failed."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!enrollmentId || !attendanceDate || !status) {
      setError("Please complete all attendance fields.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`${API}/attendance`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          enrollment: {
            enrollmentId: Number(enrollmentId),
          },
          attendanceDate,
          status,
        }),
      });

      if (!response.ok) {
        let message = "Unable to save attendance.";

        try {
          const result = await response.json();
          message = result.message || message;
        } catch {
          // Keep default error.
        }

        throw new Error(message);
      }

      setSuccess("Attendance marked successfully!");
      setEligibility(null);
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Attendance save failed."
      );
    } finally {
      setSaving(false);
    }
  }

  async function checkEligibility() {
    if (!enrollmentId) {
      setError("Please select an enrollment first.");
      return;
    }

    setChecking(true);
    setError("");
    setEligibility(null);

    try {
      const response = await fetch(
        `${API}/attendance/eligibility/${enrollmentId}`
      );

      if (!response.ok) {
        let message = "Unable to check eligibility.";

        try {
          const result = await response.json();
          message = result.message || message;
        } catch {
          // Keep default error.
        }

        throw new Error(message);
      }

      const result: Eligibility = await response.json();
      setEligibility(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Eligibility check failed."
      );
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-indigo-950 px-8 py-6 text-white">
        <h1 className="text-3xl font-bold">Applebay Institute</h1>
        <p className="mt-1 text-indigo-200">
          Student Management System
        </p>
      </header>

      <main className="mx-auto max-w-6xl p-6 md:p-8">
        <Link
          href="/"
          className="text-indigo-700 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <h2 className="mt-6 text-3xl font-bold">
          Attendance Management
        </h2>

        <p className="mt-2 text-slate-500">
          Mark attendance and check student eligibility
        </p>

        {error && (
          <div className="mt-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-6 rounded-lg bg-green-100 p-4 text-green-800">
            {success}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h3 className="text-xl font-bold">Mark Attendance</h3>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label
                htmlFor="enrollmentId"
                className="mb-2 block text-sm font-semibold"
              >
                Select Enrollment
              </label>

              <select
                id="enrollmentId"
                required
                value={enrollmentId}
                onChange={(e) => {
                  setEnrollmentId(e.target.value);
                  setEligibility(null);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
              >
                <option value="">Select student enrollment</option>

                {enrollments.map((enrollment) => (
                  <option
                    key={enrollment.enrollmentId}
                    value={enrollment.enrollmentId}
                  >
                    #{enrollment.enrollmentId} -{" "}
                    {enrollment.student?.firstName}{" "}
                    {enrollment.student?.lastName} |{" "}
                    {enrollment.course?.courseCode} |{" "}
                    {enrollment.batch?.batchCode}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="attendanceDate"
                className="mb-2 block text-sm font-semibold"
              >
                Attendance Date
              </label>

              <input
                id="attendanceDate"
                type="date"
                required
                value={attendanceDate}
                onChange={(e) =>
                  setAttendanceDate(e.target.value)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
              />
            </div>

            <div>
              <label
                htmlFor="status"
                className="mb-2 block text-sm font-semibold"
              >
                Attendance Status
              </label>

              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
              >
                <option value="PRESENT">Present</option>
                <option value="ABSENT">Absent</option>
                <option value="LATE">Late</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-700 px-6 py-3 font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Mark Attendance"}
            </button>

            <button
              type="button"
              onClick={checkEligibility}
              disabled={checking || !enrollmentId}
              className="rounded-lg bg-emerald-700 px-6 py-3 font-semibold text-white disabled:opacity-50"
            >
              {checking ? "Checking..." : "Check 80% Eligibility"}
            </button>
          </div>

          {eligibility && (
            <div className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <h4 className="font-bold text-emerald-900">
                Attendance Eligibility Result
              </h4>

              <pre className="mt-3 overflow-x-auto whitespace-pre-wrap text-sm text-slate-800">
                {JSON.stringify(eligibility, null, 2)}
              </pre>
            </div>
          )}
        </form>

        <section className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <h3 className="text-xl font-bold">
              Attendance Records ({records.length})
            </h3>
          </div>

          {loading ? (
            <p className="p-6 text-slate-500">
              Loading attendance records...
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="p-4">ID</th>
                    <th className="p-4">Student</th>
                    <th className="p-4">Course</th>
                    <th className="p-4">Batch</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {records.map((record) => (
                    <tr
                      key={record.attendanceId}
                      className="border-t border-slate-100"
                    >
                      <td className="p-4">{record.attendanceId}</td>

                      <td className="p-4 font-medium">
                        {record.enrollment?.student?.firstName}{" "}
                        {record.enrollment?.student?.lastName}
                      </td>

                      <td className="p-4">
                        {record.enrollment?.course?.courseCode}
                      </td>

                      <td className="p-4">
                        {record.enrollment?.batch?.batchCode}
                      </td>

                      <td className="p-4">
                        {record.attendanceDate}
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            record.status === "PRESENT"
                              ? "bg-green-100 text-green-800"
                              : record.status === "LATE"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-red-100 text-red-800"
                          }`}
                        >
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {records.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="p-8 text-center text-slate-500"
                      >
                        No attendance records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
