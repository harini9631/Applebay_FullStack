"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";

const API = "http://localhost:8080/api";

type Enrollment = {
  enrollmentId: number;
  student: {
    firstName: string;
    lastName: string;
  };
  course: {
    courseCode: string;
    courseName: string;
    courseFee: number;
  };
  batch: {
    batchCode: string;
  };
};

type Payment = {
  paymentId: number;
  enrollment: Enrollment;
  amount: number;
  paymentDate: string;
  paymentMethod?: string;
  receiptNo?: string;
  receiptNumber?: string;
};

type PaymentForm = {
  enrollmentId: string;
  amount: string;
  paymentDate: string;
  paymentMethod: string;
};

function getToday() {
  const date = new Date();
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );
  return localDate.toISOString().slice(0, 10);
}

export default function PaymentsPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);

  const [form, setForm] = useState<PaymentForm>({
    enrollmentId: "",
    amount: "",
    paymentDate: getToday(),
    paymentMethod: "CASH",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [checking, setChecking] = useState(false);

  const [summary, setSummary] = useState<Record<string, unknown> | null>(
    null
  );

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);

    try {
      const [enrollmentResponse, paymentResponse] =
        await Promise.all([
          fetch(`${API}/enrollments`),
          fetch(`${API}/payments`),
        ]);

      if (!enrollmentResponse.ok || !paymentResponse.ok) {
        throw new Error("Unable to load payment data.");
      }

      const enrollmentData: Enrollment[] =
        await enrollmentResponse.json();

      const paymentData: Payment[] = await paymentResponse.json();

      setEnrollments(enrollmentData);
      setPayments(paymentData);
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

  const selectedEnrollment = enrollments.find(
    (enrollment) =>
      enrollment.enrollmentId === Number(form.enrollmentId)
  );

  const selectedPayments = payments.filter(
    (payment) =>
      payment.enrollment?.enrollmentId === Number(form.enrollmentId)
  );

  const totalPaid = selectedPayments.reduce(
    (total, payment) => total + Number(payment.amount),
    0
  );

  const courseFee = Number(
    selectedEnrollment?.course?.courseFee ?? 0
  );

  const remainingBalance = Math.max(courseFee - totalPaid, 0);

  function updateField(field: keyof PaymentForm, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    if (field === "enrollmentId") {
      setSummary(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const amount = Number(form.amount);

    if (!form.enrollmentId || !form.paymentDate || !form.paymentMethod) {
      setError("Please complete all payment fields.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Payment amount must be greater than zero.");
      return;
    }

    if (amount > remainingBalance) {
      setError("Payment amount cannot exceed remaining balance.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`${API}/payments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          enrollment: {
            enrollmentId: Number(form.enrollmentId),
          },
          amount,
          paymentDate: form.paymentDate,
          paymentMethod: form.paymentMethod,
        }),
      });

      if (!response.ok) {
        let message = "Unable to record payment.";

        try {
          const result = await response.json();
          message = result.message || message;
        } catch {
          // Keep default message.
        }

        throw new Error(message);
      }

      setSuccess("Payment recorded successfully!");
      setSummary(null);

      setForm((previous) => ({
        ...previous,
        amount: "",
      }));

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Payment recording failed."
      );
    } finally {
      setSaving(false);
    }
  }

  async function checkSummary() {
    if (!form.enrollmentId) {
      setError("Please select an enrollment.");
      return;
    }

    setChecking(true);
    setError("");
    setSummary(null);

    try {
      const response = await fetch(
        `${API}/payments/summary/${form.enrollmentId}`
      );

      if (!response.ok) {
        throw new Error("Unable to load payment summary.");
      }

      const result: Record<string, unknown> = await response.json();
      setSummary(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Payment summary failed."
      );
    } finally {
      setChecking(false);
    }
  }

  function formatMoney(amount: number) {
    return `Rs. ${amount.toLocaleString("en-LK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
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
          Payments Management
        </h2>

        <p className="mt-2 text-slate-500">
          Record installments and track student payments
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
          <h3 className="text-xl font-bold">Record New Payment</h3>

          <div className="mt-5">
            <label
              htmlFor="enrollmentId"
              className="mb-2 block text-sm font-semibold"
            >
              Select Enrollment
            </label>

            <select
              id="enrollmentId"
              required
              value={form.enrollmentId}
              onChange={(e) =>
                updateField("enrollmentId", e.target.value)
              }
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

          {selectedEnrollment && (
            <div className="mt-5 grid gap-4 rounded-lg bg-indigo-50 p-5 md:grid-cols-3">
              <div>
                <p className="text-sm text-slate-500">
                  Course Fee
                </p>
                <p className="mt-1 text-xl font-bold">
                  {formatMoney(courseFee)}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Total Paid
                </p>
                <p className="mt-1 text-xl font-bold text-green-700">
                  {formatMoney(totalPaid)}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Remaining Balance
                </p>
                <p className="mt-1 text-xl font-bold text-red-700">
                  {formatMoney(remainingBalance)}
                </p>
              </div>
            </div>
          )}

          <div className="mt-5 grid gap-5 md:grid-cols-3">
            <div>
              <label
                htmlFor="amount"
                className="mb-2 block text-sm font-semibold"
              >
                Payment Amount (LKR)
              </label>

              <input
                id="amount"
                type="number"
                min="0.01"
                step="0.01"
                required
                value={form.amount}
                onChange={(e) =>
                  updateField("amount", e.target.value)
                }
                placeholder="e.g. 10000"
                className="w-full rounded-lg border border-slate-300 px-4 py-3"
              />
            </div>

            <div>
              <label
                htmlFor="paymentDate"
                className="mb-2 block text-sm font-semibold"
              >
                Payment Date
              </label>

              <input
                id="paymentDate"
                type="date"
                required
                value={form.paymentDate}
                onChange={(e) =>
                  updateField("paymentDate", e.target.value)
                }
                className="w-full rounded-lg border border-slate-300 px-4 py-3"
              />
            </div>

            <div>
              <label
                htmlFor="paymentMethod"
                className="mb-2 block text-sm font-semibold"
              >
                Payment Method
              </label>

              <select
                id="paymentMethod"
                value={form.paymentMethod}
                onChange={(e) =>
                  updateField("paymentMethod", e.target.value)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
              >
                <option value="CASH">Cash</option>
                <option value="CARD">Card</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving || !form.enrollmentId}
              className="rounded-lg bg-indigo-700 px-6 py-3 font-semibold text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : "Record Payment"}
            </button>

            <button
              type="button"
              onClick={checkSummary}
              disabled={checking || !form.enrollmentId}
              className="rounded-lg bg-emerald-700 px-6 py-3 font-semibold text-white disabled:opacity-50"
            >
              {checking ? "Checking..." : "Check Payment Summary"}
            </button>
          </div>

          {summary && (
            <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4">
              <h4 className="font-bold text-green-900">
                Payment Summary
              </h4>

              <pre className="mt-3 overflow-x-auto whitespace-pre-wrap text-sm text-slate-800">
                {JSON.stringify(summary, null, 2)}
              </pre>
            </div>
          )}
        </form>

        <section className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <h3 className="text-xl font-bold">
              Payment History ({payments.length})
            </h3>
          </div>

          {loading ? (
            <p className="p-6 text-slate-500">
              Loading payments...
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="p-4">Receipt</th>
                    <th className="p-4">Student</th>
                    <th className="p-4">Course</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Method</th>
                    <th className="p-4">Amount</th>
                  </tr>
                </thead>

                <tbody>
                  {payments.map((payment) => (
                    <tr
                      key={payment.paymentId}
                      className="border-t border-slate-100"
                    >
                      <td className="p-4 font-medium text-indigo-700">
                        {payment.receiptNo ||
                          payment.receiptNumber ||
                          `#${payment.paymentId}`}
                      </td>

                      <td className="p-4">
                        {payment.enrollment?.student?.firstName}{" "}
                        {payment.enrollment?.student?.lastName}
                      </td>

                      <td className="p-4">
                        {payment.enrollment?.course?.courseCode}
                      </td>

                      <td className="p-4">
                        {payment.paymentDate}
                      </td>

                      <td className="p-4">
                        {payment.paymentMethod || "-"}
                      </td>

                      <td className="p-4 font-semibold">
                        {formatMoney(Number(payment.amount))}
                      </td>
                    </tr>
                  ))}

                  {payments.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="p-8 text-center text-slate-500"
                      >
                        No payments found.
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
