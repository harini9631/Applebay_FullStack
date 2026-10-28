
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

type StudentForm = {
  firstName: string;
  lastName: string;
  nicNo: string;
  email: string;
  tpNumber: string;
  address: string;
  dateOfBirth: string;
};

type RegisteredStudent = StudentForm & {
  studentId: number;
  studentNumber: string;
};

const initialForm: StudentForm = {
  firstName: "",
  lastName: "",
  nicNo: "",
  email: "",
  tpNumber: "",
  address: "",
  dateOfBirth: "",
};

export default function RegisterPage() {
  const [form, setForm] = useState<StudentForm>(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [registered, setRegistered] =
    useState<RegisteredStudent | null>(null);

  function updateField(
    field: keyof StudentForm,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setRegistered(null);
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:8080/api/students",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      if (!response.ok) {
        let message = "Student registration failed.";

        try {
          const result = await response.json();
          message = result.message || message;
        } catch {
          // Keep the default error message.
        }

        throw new Error(message);
      }

      const student: RegisteredStudent = await response.json();

      setRegistered(student);
      setForm(initialForm);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Cannot connect to backend."
      );
    } finally {
      setLoading(false);
    }
  }

  const fields: {
    name: keyof StudentForm;
    label: string;
    type: string;
    placeholder: string;
  }[] = [
    {
      name: "firstName",
      label: "First Name",
      type: "text",
      placeholder: "Enter first name",
    },
    {
      name: "lastName",
      label: "Last Name",
      type: "text",
      placeholder: "Enter last name",
    },
    {
      name: "nicNo",
      label: "NIC Number",
      type: "text",
      placeholder: "Enter NIC number",
    },
    {
      name: "email",
      label: "Email Address",
      type: "email",
      placeholder: "Enter email address",
    },
    {
      name: "tpNumber",
      label: "Phone Number",
      type: "tel",
      placeholder: "Enter phone number",
    },
    {
      name: "address",
      label: "Address",
      type: "text",
      placeholder: "Enter address",
    },
    {
      name: "dateOfBirth",
      label: "Date of Birth",
      type: "date",
      placeholder: "",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-indigo-950 px-8 py-6 text-white">
        <h1 className="text-3xl font-bold">
          Applebay Institute
        </h1>
        <p className="mt-1 text-indigo-200">
          Student Management System
        </p>
      </header>

      <main className="mx-auto max-w-3xl p-6 md:p-8">
        <Link
          href="/students"
          className="text-indigo-700 hover:underline"
        >
          ← Back to Students
        </Link>

        <h2 className="mt-6 text-3xl font-bold">
          Register New Student
        </h2>

        <p className="mt-2 text-slate-500">
          Enter student information to create a new registration.
        </p>

        {registered && (
          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-5 text-green-800">
            <p className="font-bold">
              Student registered successfully!
            </p>
            <p className="mt-2">
              Student Number:{" "}
              <strong>{registered.studentNumber}</strong>
            </p>
            <p>
              Name: {registered.firstName}{" "}
              {registered.lastName}
            </p>
            <Link
              href="/students"
              className="mt-3 inline-block font-semibold underline"
            >
              View Students
            </Link>
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-xl bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="grid gap-5 md:grid-cols-2">
            {fields.map((field) => (
              <div
                key={field.name}
                className={
                  field.name === "address"
                    ? "md:col-span-2"
                    : ""
                }
              >
                <label
                  htmlFor={field.name}
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  {field.label}
                </label>

                <input
                  id={field.name}
                  type={field.type}
                  value={form[field.name]}
                  onChange={(event) =>
                    updateField(
                      field.name,
                      event.target.value
                    )
                  }
                  placeholder={field.placeholder}
                  required
                  max={
                    field.name === "dateOfBirth"
                      ? new Date().toISOString().slice(0, 10)
                      : undefined
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-indigo-600"
                />
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-8 w-full rounded-lg bg-indigo-700 px-6 py-3 font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
          >
            {loading
              ? "Registering..."
              : "Register Student"}
          </button>
        </form>
      </main>
    </div>
  );
}
