
"use client";

import { useState } from "react";

const statuses = [
  "PENDING",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export default function OrderManager({
  id,
  status,
}: {
  id: string;
  status: string;
}) {
  const [value, setValue] = useState(status);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    setMessage("");

    try {
      const response = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: value,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error || "Failed to update order.");
        return;
      }

      setMessage("Order status saved.");
    } catch {
      setMessage("Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <select
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setMessage("");
        }}
        disabled={busy}
      >
        {statuses.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>

      <button
        className="secondary"
        onClick={save}
        disabled={busy}
        style={{ marginTop: 6 }}
      >
        {busy ? "Saving..." : "Save"}
      </button>

      <small>{message}</small>
    </div>
  );
}
