"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";

const API = "http://localhost:8080/api";

type Student = {
  studentId: number;
  firstName: string;
  lastName: string;
  studentNo?: string;
  studentNumber?: string;
};

type Course = {
  courseId: number;
  courseCode: string;
  courseName: string;
  isActive: boolean;
};

type Batch = {
  batchId: number;
  batchCode: string;
  course: Course;
};

type Enrollment = {
  enrollmentId: number;
  student: Student;
  course: Course;
  batch: Batch;
  enrollmentDate?: string;
  status?: string;
};

export default function EnrollmentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);

  const [studentSearch, setStudentSearch] = useState("");
  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [batchId, setBatchId] = useState("");

  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);

    try {
      const [coursesRes, batchesRes, enrollmentsRes] =
        await Promise.all([
          fetch(`${API}/courses`),
          fetch(`${API}/batches`),
          fetch(`${API}/enrollments`),
        ]);

      if (!coursesRes.ok || !batchesRes.ok || !enrollmentsRes.ok) {
        throw new Error("Unable to load enrollment data.");
      }

      setCourses(await coursesRes.json());
      setBatches(await batchesRes.json());
      setEnrollments(await enrollmentsRes.json());
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Backend connection failed."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function searchStudents() {
    setSearching(true);
    setError("");

    try {
      const response = await fetch(
        `${API}/students/search?keyword=${encodeURIComponent(
          studentSearch.trim()
        )}&page=0&size=20`
      );

      if (!response.ok) {
        throw new Error("Unable to search students.");
      }

      const result = await response.json();
      setStudents(result.content ?? []);
      setStudentId("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Student search failed."
      );
    } finally {
      setSearching(false);
    }
  }

  const selectedCourse = courses.find(
    (course) => course.courseId === Number(courseId)
  );

  const availableBatches = batches.filter(
    (batch) => batch.course?.courseId === Number(courseId)
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!studentId || !courseId || !batchId) {
      setError("Please select a student, course and batch.");
      return;
    }

    if (!selectedCourse?.isActive) {
      setError("Please select an active course.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`${API}/enrollments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          student: { studentId: Number(studentId) },
          course: { courseId: Number(courseId) },
          batch: { batchId: Number(batchId) },
        }),
      });

      if (!response.ok) {
        let message = "Unable to enroll student.";

        try {
          const result = await response.json();
          message = result.message || message;
        } catch {
          // Use default message.
        }

        throw new Error(message);
      }

      setSuccess("Student enrolled successfully!");
      setStudentId("");
      setCourseId("");
      setBatchId("");
      setStudents([]);
      setStudentSearch("");

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Enrollment failed."
      );
    } finally {
      setSaving(false);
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
        <Link href="/" className="text-indigo-700 hover:underline">
          ← Back to Dashboard
        </Link>

        <h2 className="mt-6 text-3xl font-bold">
          Enrollments Management
        </h2>

        <p className="mt-2 text-slate-500">
          Register students for courses and batches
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
          <h3 className="text-xl font-bold">New Enrollment</h3>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-semibold">
              Search Student
            </label>

            <div className="flex flex-wrap gap-3">
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Enter student name or NIC"
                className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3"
              />

              <button
                type="button"
                onClick={searchStudents}
                disabled={searching}
                className="rounded-lg bg-slate-800 px-5 py-3 font-semibold text-white disabled:opacity-50"
              >
                {searching ? "Searching..." : "Search"}
              </button>
            </div>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="studentId"
                className="mb-2 block text-sm font-semibold"
              >
                Select Student
              </label>

              <select
                id="studentId"
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
              >
                <option value="">Select a student</option>

                {students.map((student) => (
                  <option
                    key={student.studentId}
                    value={student.studentId}
                  >
                    {student.studentNo ||
                      student.studentNumber ||
                      `ID ${student.studentId}`}{" "}
                    - {student.firstName} {student.lastName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="courseId"
                className="mb-2 block text-sm font-semibold"
              >
                Select Course
              </label>

              <select
                id="courseId"
                required
                value={courseId}
                onChange={(e) => {
                  setCourseId(e.target.value);
                  setBatchId("");
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
              >
                <option value="">Select a course</option>

                {courses
                  .filter((course) => course.isActive)
                  .map((course) => (
                    <option
                      key={course.courseId}
                      value={course.courseId}
                    >
                      {course.courseCode} - {course.courseName}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="batchId"
                className="mb-2 block text-sm font-semibold"
              >
                Select Batch
              </label>

              <select
                id="batchId"
                required
                value={batchId}
                disabled={!courseId}
                onChange={(e) => setBatchId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 disabled:bg-slate-100"
              >
                <option value="">Select a batch</option>

                {availableBatches.map((batch) => (
                  <option
                    key={batch.batchId}
                    value={batch.batchId}
                  >
                    {batch.batchCode}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-6 rounded-lg bg-indigo-700 px-6 py-3 font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
          >
            {saving ? "Enrolling..." : "Enroll Student"}
          </button>
        </form>

        <section className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <h3 className="text-xl font-bold">
              Enrollment List ({enrollments.length})
            </h3>
          </div>

          {loading ? (
            <p className="p-6 text-slate-500">
              Loading enrollments...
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
                    <th className="p-4">Enrollment Date</th>
                  </tr>
                </thead>

                <tbody>
                  {enrollments.map((enrollment) => (
                    <tr
                      key={enrollment.enrollmentId}
                      className="border-t border-slate-100"
                    >
                      <td className="p-4">
                        {enrollment.enrollmentId}
                      </td>

                      <td className="p-4 font-medium">
                        {enrollment.student?.firstName}{" "}
                        {enrollment.student?.lastName}
                      </td>

                      <td className="p-4">
                        {enrollment.course?.courseCode}
                      </td>

                      <td className="p-4">
                        {enrollment.batch?.batchCode}
                      </td>

                      <td className="p-4">
                        {enrollment.enrollmentDate || "-"}
                      </td>
                    </tr>
                  ))}

                  {enrollments.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="p-8 text-center text-slate-500"
                      >
                        No enrollments found.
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
