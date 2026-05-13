"use client";
import { useState } from "react";

export default function CalculatorPage() {
  const [total, setTotal] = useState(0);
  const [people, setPeople] = useState(1);

  const share = people > 0 ? total / people : 0;
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-3xl font-bold">Split Calculator</h1>

      <label className="flex flex-col gap-1">
        <span className="text-sm text-gray-600">Total amount (฿)</span>
        <input
          type="number"
          value={total}
          onChange={(e) => setTotal(Number(e.target.value))}
          className="rounded border border-gray-300 px-3 py-2"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm text-gray-600">Number of friends</span>
        <input
          type="number"
          value={people}
          onChange={(e) => setPeople(Number(e.target.value))}
          className="rounded border border-gray-300 px-3 py-2"
        />
      </label>

      <p className="text-xl">
        Each person owes: <span className="font-bold">฿{share.toFixed(2)}</span>
      </p>
    </main>
  );
  8;
}
