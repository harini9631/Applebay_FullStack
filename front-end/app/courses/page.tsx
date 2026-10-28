"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";

const API_URL = "http://localhost:8080/api/courses";

type Course = {
  courseId: number;
  courseCode: string;
  courseName: string;
  durationMonths: number;
  courseFee: number;
  isActive: boolean;
};

type CourseForm = {
  courseCode: string;
  courseName: string;
  durationMonths: string;
  courseFee: string;
};

const emptyForm: CourseForm = {
  courseCode: "",
  courseName: "",
  durationMonths: "",
  courseFee: "",
};

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [form, setForm] = useState<CourseForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCourses = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to load courses.");
      }

      const data: Course[] = await response.json();
      setCourses(data);
    } catch {
      setError("Cannot load courses. Check backend connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCourses();
  }, [loadCourses]);

  function updateField(field: keyof CourseForm, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function startEdit(course: Course) {
    setEditingId(course.courseId);
    setForm({
      courseCode: course.courseCode,
      courseName: course.courseName,
      durationMonths: String(course.durationMonths),
      courseFee: String(course.courseFee),
    });
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      courseCode: form.courseCode.trim(),
      courseName: form.courseName.trim(),
      durationMonths: Number(form.durationMonths),
      courseFee: Number(form.courseFee),
    };

    if (!payload.courseCode || !payload.courseName) {
      setError("Course code and name are required.");
      setSaving(false);
      return;
    }

    if (
      !Number.isInteger(payload.durationMonths) ||
      payload.durationMonths <= 0
    ) {
      setError("Duration must be a positive whole number.");
      setSaving(false);
      return;
    }

    if (!Number.isFinite(payload.courseFee) || payload.courseFee < 0) {
      setError("Course fee must be zero or greater.");
      setSaving(false);
      return;
    }

    try {
      const isEditing = editingId !== null;
      const url = isEditing ? `${API_URL}/${editingId}` : API_URL;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        let message = "Could not save course.";

        try {
          const result = await response.json();
          message = result.message || message;
        } catch {
          // Use default error message.
        }

        throw new Error(message);
      }

      setForm(emptyForm);
      setEditingId(null);
      setSuccess(
        isEditing
          ? "Course updated successfully!"
          : "Course added successfully!"
      );
      await loadCourses();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Cannot connect to backend."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deactivateCourse(course: Course) {
    if (!course.isActive) return;

    const confirmed = window.confirm(
      `Deactivate ${course.courseName}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_URL}/${course.courseId}/deactivate`,
        { method: "PATCH" }
      );

      if (!response.ok) {
        let message = "Could not deactivate course.";

        try {
          const result = await response.json();
          message = result.message || message;
        } catch {
          // Use default error message.
        }

        throw new Error(message);
      }

      setSuccess("Course deactivated successfully!");
      await loadCourses();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Cannot connect to backend."
      );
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
          Courses Management
        </h2>
        <p className="mt-2 text-slate-500">
          Add, update and manage institute courses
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
          <h3 className="text-xl font-bold">
            {editingId !== null ? "Edit Course" : "Add New Course"}
          </h3>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="courseCode"
                className="mb-2 block text-sm font-semibold"
              >
                Course Code
              </label>
              <input
                id="courseCode"
                required
                value={form.courseCode}
                onChange={(e) =>
                  updateField("courseCode", e.target.value)
                }
                placeholder="e.g. IT003"
                className="w-full rounded-lg border border-slate-300 px-4 py-3"
              />
            </div>

            <div>
              <label
                htmlFor="courseName"
                className="mb-2 block text-sm font-semibold"
              >
                Course Name
              </label>
              <input
                id="courseName"
                required
                value={form.courseName}
                onChange={(e) =>
                  updateField("courseName", e.target.value)
                }
                placeholder="e.g. Diploma in Web Development"
                className="w-full rounded-lg border border-slate-300 px-4 py-3"
              />
            </div>

            <div>
              <label
                htmlFor="durationMonths"
                className="mb-2 block text-sm font-semibold"
              >
                Duration (Months)
              </label>
              <input
                id="durationMonths"
                type="number"
                min="1"
                step="1"
                required
                value={form.durationMonths}
                onChange={(e) =>
                  updateField("durationMonths", e.target.value)
                }
                placeholder="e.g. 12"
                className="w-full rounded-lg border border-slate-300 px-4 py-3"
              />
            </div>

            <div>
              <label
                htmlFor="courseFee"
                className="mb-2 block text-sm font-semibold"
              >
                Course Fee (LKR)
              </label>
              <input
                id="courseFee"
                type="number"
                min="0"
                step="0.01"
                required
                value={form.courseFee}
                onChange={(e) =>
                  updateField("courseFee", e.target.value)
                }
                placeholder="e.g. 60000"
                className="w-full rounded-lg border border-slate-300 px-4 py-3"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-700 px-6 py-3 font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId !== null
                  ? "Update Course"
                  : "Add Course"}
            </button>

            {editingId !== null && (
              <button
                type="button"
                onClick={cancelEdit}
                className="rounded-lg border border-slate-300 px-6 py-3"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        <section className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <h3 className="text-xl font-bold">
              Course List ({courses.length})
            </h3>
          </div>

          {loading ? (
            <p className="p-6 text-slate-500">Loading courses...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="p-4">Code</th>
                    <th className="p-4">Course Name</th>
                    <th className="p-4">Duration</th>
                    <th className="p-4">Fee</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {courses.map((course) => (
                    <tr
                      key={course.courseId}
                      className="border-t border-slate-100"
                    >
                      <td className="p-4 font-semibold text-indigo-700">
                        {course.courseCode}
                      </td>
                      <td className="p-4">{course.courseName}</td>
                      <td className="p-4">
                        {course.durationMonths} months
                      </td>
                      <td className="p-4">
                        Rs. {Number(course.courseFee).toLocaleString()}
                      </td>
                      <td className="p-4">
                        <span
                          className={
                            course.isActive
                              ? "rounded-full bg-green-100 px-3 py-1 text-green-700"
                              : "rounded-full bg-red-100 px-3 py-1 text-red-700"
                          }
                        >
                          {course.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(course)}
                            className="rounded-lg bg-blue-100 px-3 py-2 font-medium text-blue-700"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => deactivateCourse(course)}
                            disabled={!course.isActive}
                            className="rounded-lg bg-red-100 px-3 py-2 font-medium text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Deactivate
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {courses.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="p-8 text-center text-slate-500"
                      >
                        No courses found.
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
