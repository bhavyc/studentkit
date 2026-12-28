"use client";

import { useMemo, useState } from "react";
import {
  calculateCompoundGrowth,
  calculateLoanEmi,
} from "@/lib/math-finance-utils";

type Mode = "emi" | "compound";

function fmtNum(val: number): string {
  return Math.round(val).toLocaleString();
}

export function LoanCompoundCalculatorTool() {
  const [mode, setMode] = useState<Mode>("emi");

  // EMI inputs
  const [loanAmount, setLoanAmount] = useState("500000");
  const [loanRate, setLoanRate] = useState("8.5");
  const [loanYears, setLoanYears] = useState("5");

  // Compound / SIP inputs
  const [initialDeposit, setInitialDeposit] = useState("50000");
  const [monthlySip, setMonthlySip] = useState("5000");
  const [compoundRate, setCompoundRate] = useState("11");
  const [compoundYears, setCompoundYears] = useState("10");

  const emi = useMemo(
    () =>
      calculateLoanEmi(
        Number(loanAmount) || 0,
        Number(loanRate) || 0,
        Math.max(1, Math.round((Number(loanYears) || 1) * 12))
      ),
    [loanAmount, loanRate, loanYears]
  );

  const growth = useMemo(
    () =>
      calculateCompoundGrowth(
        Number(initialDeposit) || 0,
        Number(monthlySip) || 0,
        Number(compoundRate) || 0,
        Number(compoundYears) || 1
      ),
    [initialDeposit, monthlySip, compoundRate, compoundYears]
  );

  return (
    <div className="space-y-6">
      <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-900">
        {(
          [
            { id: "emi", label: "Education Loan & EMI Calculator" },
            { id: "compound", label: "Compound Interest & SIP Planner" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMode(tab.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              mode === tab.id
                ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50"
                : "text-zinc-600 dark:text-zinc-400"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mode === "emi" ? (
        <div className="space-y-6">
          <div className="grid gap-4 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-950">
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                Loan Principal
              </label>
              <input
                type="number"
                min={0}
                value={loanAmount}
                onChange={(e) => setLoanAmount(e.target.value)}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 font-mono text-sm font-bold dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                Annual Interest Rate (% p.a.)
              </label>
              <input
                type="number"
                min={0}
                step="0.1"
                value={loanRate}
                onChange={(e) => setLoanRate(e.target.value)}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 font-mono text-sm font-bold dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                Repayment Tenure (Years)
              </label>
              <input
                type="number"
                min={1}
                max={40}
                value={loanYears}
                onChange={(e) => setLoanYears(e.target.value)}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 font-mono text-sm font-bold dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900/60 dark:bg-blue-950/30">
              <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
                Monthly EMI
              </div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-zinc-950 dark:text-zinc-50">
                {fmtNum(emi.monthlyEmi)}
              </div>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
              <div className="text-xs font-medium text-zinc-500">Total Interest Payable</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-zinc-950 dark:text-zinc-50">
                {fmtNum(emi.totalInterest)}
              </div>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
              <div className="text-xs font-medium text-zinc-500">Total Repayment</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-zinc-950 dark:text-zinc-50">
                {fmtNum(emi.totalPayment)}
              </div>
            </div>
          </div>

          {emi.schedule.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
              <div className="border-b border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs font-bold text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                Year-by-Year Amortization Schedule
              </div>
              <div className="max-h-72 overflow-auto">
                <table className="w-full text-left font-mono text-xs">
                  <thead className="bg-zinc-50/70 text-[11px] uppercase text-zinc-500 dark:bg-zinc-900/60">
                    <tr>
                      <th className="px-4 py-2">Year</th>
                      <th className="px-4 py-2">Principal Paid</th>
                      <th className="px-4 py-2">Interest Paid</th>
                      <th className="px-4 py-2">Ending Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
                    {emi.schedule.map((row) => (
                      <tr key={row.year}>
                        <td className="px-4 py-2 font-bold">Year {row.year}</td>
                        <td className="px-4 py-2">{fmtNum(row.principalPaid)}</td>
                        <td className="px-4 py-2">{fmtNum(row.interestPaid)}</td>
                        <td className="px-4 py-2">{fmtNum(row.endingBalance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-950">
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                Initial Deposit
              </label>
              <input
                type="number"
                min={0}
                value={initialDeposit}
                onChange={(e) => setInitialDeposit(e.target.value)}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 font-mono text-sm font-bold dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                Monthly Savings / SIP
              </label>
              <input
                type="number"
                min={0}
                value={monthlySip}
                onChange={(e) => setMonthlySip(e.target.value)}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 font-mono text-sm font-bold dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                Expected Return (% p.a.)
              </label>
              <input
                type="number"
                min={0}
                step="0.5"
                value={compoundRate}
                onChange={(e) => setCompoundRate(e.target.value)}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 font-mono text-sm font-bold dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                Duration (Years)
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={compoundYears}
                onChange={(e) => setCompoundYears(e.target.value)}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 font-mono text-sm font-bold dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                Projected Value
              </div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-zinc-950 dark:text-zinc-50">
                {fmtNum(growth.finalAmount)}
              </div>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
              <div className="text-xs font-medium text-zinc-500">Total Invested</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-zinc-950 dark:text-zinc-50">
                {fmtNum(growth.totalInvested)}
              </div>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
              <div className="text-xs font-medium text-zinc-500">Wealth Gained</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-zinc-950 dark:text-zinc-50">
                {fmtNum(growth.totalGain)}
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <div className="border-b border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs font-bold text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
              Yearly Compounding Breakdown
            </div>
            <div className="max-h-72 overflow-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead className="bg-zinc-50/70 text-[11px] uppercase text-zinc-500 dark:bg-zinc-900/60">
                  <tr>
                    <th className="px-4 py-2">Year</th>
                    <th className="px-4 py-2">Invested</th>
                    <th className="px-4 py-2">Interest Earned</th>
                    <th className="px-4 py-2">Total Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
                  {growth.schedule.map((row) => (
                    <tr key={row.year}>
                      <td className="px-4 py-2 font-bold">Year {row.year}</td>
                      <td className="px-4 py-2">{fmtNum(row.invested)}</td>
                      <td className="px-4 py-2 text-emerald-700 dark:text-emerald-400">
                        +{fmtNum(row.interestEarned)}
                      </td>
                      <td className="px-4 py-2 font-bold">{fmtNum(row.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
