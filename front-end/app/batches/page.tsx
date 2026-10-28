"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";

const API_BASE = "http://localhost:8080/api";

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
  startDate: string;
  endDate: string;
};

type BatchForm = {
  batchCode: string;
  courseId: string;
  startDate: string;
  endDate: string;
};

const emptyForm: BatchForm = {
  batchCode: "",
  courseId: "",
  startDate: "",
  endDate: "",
};

export default function BatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [form, setForm] = useState<BatchForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);

    try {
      const [batchesResponse, coursesResponse] = await Promise.all([
        fetch(`${API_BASE}/batches`),
        fetch(`${API_BASE}/courses`),
      ]);

      if (!batchesResponse.ok || !coursesResponse.ok) {
        throw new Error("Failed to load batches or courses.");
      }

      const batchesData: Batch[] = await batchesResponse.json();
      const coursesData: Course[] = await coursesResponse.json();

      setBatches(batchesData);
      setCourses(coursesData);
      setError("");
    } catch {
      setError(
        "Cannot load batches or courses. Check backend connection and CORS."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function updateField(field: keyof BatchForm, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function startEdit(batch: Batch) {
    setEditingId(batch.batchId);

    setForm({
      batchCode: batch.batchCode,
      courseId: String(batch.course.courseId),
      startDate: batch.startDate,
      endDate: batch.endDate,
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
    setError("");
    setSuccess("");

    if (!form.batchCode.trim() || !form.courseId) {
      setError("Batch code and course are required.");
      return;
    }

    if (!form.startDate || !form.endDate) {
      setError("Start date and end date are required.");
      return;
    }

    if (form.endDate < form.startDate) {
      setError("End date cannot be earlier than start date.");
      return;
    }

    const selectedCourse = courses.find(
      (course) => course.courseId === Number(form.courseId)
    );

    if (!selectedCourse) {
      setError("Please select a valid course.");
      return;
    }

    if (editingId === null && !selectedCourse.isActive) {
      setError("Cannot create a batch for an inactive course.");
      return;
    }

    setSaving(true);

    try {
      const isEditing = editingId !== null;

      const payload = {
        batchCode: form.batchCode.trim(),
        course: {
          courseId: Number(form.courseId),
        },
        startDate: form.startDate,
        endDate: form.endDate,
      };

      const response = await fetch(
        isEditing
          ? `${API_BASE}/batches/${editingId}`
          : `${API_BASE}/batches`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        let message = "Could not save batch.";

        try {
          const result = await response.json();
          message = result.message || message;
        } catch {
          // Keep default error message.
        }

        throw new Error(message);
      }

      setSuccess(
        isEditing
          ? "Batch updated successfully!"
          : "Batch added successfully!"
      );

      setEditingId(null);
      setForm(emptyForm);
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Cannot connect to backend."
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
        <Link
          href="/"
          className="text-indigo-700 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <h2 className="mt-6 text-3xl font-bold">
          Batches Management
        </h2>

        <p className="mt-2 text-slate-500">
          Create and manage course batches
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
            {editingId !== null ? "Edit Batch" : "Add New Batch"}
          </h3>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="batchCode"
                className="mb-2 block text-sm font-semibold"
              >
                Batch Code
              </label>

              <input
                id="batchCode"
                required
                value={form.batchCode}
                onChange={(e) =>
                  updateField("batchCode", e.target.value)
                }
                placeholder="e.g. IT-2027-A"
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
              />
            </div>

            <div>
              <label
                htmlFor="courseId"
                className="mb-2 block text-sm font-semibold"
              >
                Course
              </label>

              <select
                id="courseId"
                required
                value={form.courseId}
                onChange={(e) =>
                  updateField("courseId", e.target.value)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
              >
                <option value="">Select a course</option>

                {courses
                  .filter(
                    (course) =>
                      course.isActive ||
                      (editingId !== null &&
                        course.courseId === Number(form.courseId))
                  )
                  .map((course) => (
                    <option
                      key={course.courseId}
                      value={course.courseId}
                    >
                      {course.courseCode} - {course.courseName}
                      {!course.isActive ? " (Inactive)" : ""}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="startDate"
                className="mb-2 block text-sm font-semibold"
              >
                Start Date
              </label>

              <input
                id="startDate"
                type="date"
                required
                value={form.startDate}
                onChange={(e) =>
                  updateField("startDate", e.target.value)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
              />
            </div>

            <div>
              <label
                htmlFor="endDate"
                className="mb-2 block text-sm font-semibold"
              >
                End Date
              </label>

              <input
                id="endDate"
                type="date"
                required
                min={form.startDate || undefined}
                value={form.endDate}
                onChange={(e) =>
                  updateField("endDate", e.target.value)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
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
                  ? "Update Batch"
                  : "Add Batch"}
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
              Batch List ({batches.length})
            </h3>
          </div>

          {loading ? (
            <p className="p-6 text-slate-500">
              Loading batches...
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="p-4">Batch Code</th>
                    <th className="p-4">Course</th>
                    <th className="p-4">Start Date</th>
                    <th className="p-4">End Date</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {batches.map((batch) => (
                    <tr
                      key={batch.batchId}
                      className="border-t border-slate-100"
                    >
                      <td className="p-4 font-semibold text-indigo-700">
                        {batch.batchCode}
                      </td>

                      <td className="p-4">
                        {batch.course.courseCode} -{" "}
                        {batch.course.courseName}
                      </td>

                      <td className="p-4">{batch.startDate}</td>
                      <td className="p-4">{batch.endDate}</td>

                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() => startEdit(batch)}
                          className="rounded-lg bg-blue-100 px-4 py-2 font-medium text-blue-700"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}

                  {batches.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="p-8 text-center text-slate-500"
                      >
                        No batches found.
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
