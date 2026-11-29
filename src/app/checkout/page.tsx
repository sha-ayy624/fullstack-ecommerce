
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatPrice } from "@/lib/money";

type Item = {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

type PaymentMethod = "UPI" | "CARD" | "NETBANKING";
type DemoOutcome = "SUCCESS" | "FAILED";

export default function CheckoutPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("UPI");

  const [demoOutcome, setDemoOutcome] =
    useState<DemoOutcome>("SUCCESS");

  const router = useRouter();

  useEffect(() => {
    try {
      setItems(JSON.parse(localStorage.getItem("nova_cart") || "[]"));
    } catch {
      setItems([]);
    }

    setReady(true);
  }, []);

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  async function payNow() {
    if (busy) return;

    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          items: items.map(({ productId, quantity }) => ({
            productId,
            quantity
          })),
          paymentMethod,
          demoOutcome
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not complete checkout.");
      }

      if (data.paymentStatus === "FAILED") {
        setError(
          data.message || "Demo payment failed. Please try again."
        );
        setBusy(false);
        return;
      }

      if (data.paymentStatus !== "SUCCESS") {
        throw new Error("Unexpected payment response.");
      }

      localStorage.removeItem("nova_cart");

      router.push(
        `/payment/success?order_id=${encodeURIComponent(data.orderId)}&method=${paymentMethod}`
      );

      router.refresh();

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );

      setBusy(false);
    }
  }

  if (!ready) {
    return <div className="container">Loading checkout...</div>;
  }

  if (!items.length) {
    return (
      <div className="container empty">
        <h2>Your cart is empty</h2>
        <Link className="primary" href="/">
          Shop products
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: 780 }}>
      <div className="eyebrow">Almost yours</div>

      <h1 style={{ fontFamily: "Manrope" }}>
        Checkout
      </h1>

      {/* Order Summary */}
      <div className="panel">
        <h2>Order summary</h2>

        {items.map((item) => (
          <div
            key={item.productId}
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 16,
              padding: "10px 0"
            }}
          >
            <span>
              {item.name} × {item.quantity}
            </span>

            <strong>
              {formatPrice(item.price * item.quantity)}
            </strong>
          </div>
        ))}

        <hr />

        <h2>Total: {formatPrice(total)}</h2>
      </div>

      {/* Payment Method */}
      <div className="panel">
        <div className="eyebrow">Demo checkout</div>

        <h2>Select a payment method</h2>

        <p className="muted">
          Choose how you would like to simulate your payment.
          No real money will be charged.
        </p>

        <div style={{ display: "grid", gap: 12, marginTop: 18 }}>
          {([
            ["UPI", "UPI", "Pay using a demo UPI option"],
            ["CARD", "Credit / Debit Card", "Simulated card payment"],
            ["NETBANKING", "Net Banking", "Simulated bank payment"]
          ] as [PaymentMethod, string, string][]).map(
            ([value, label, description]) => (
              <label
                key={value}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  border:
                    paymentMethod === value
                      ? "2px solid var(--accent)"
                      : "1px solid var(--line)",
                  borderRadius: 10,
                  padding: 14,
                  cursor: "pointer"
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={value}
                  checked={paymentMethod === value}
                  onChange={() => setPaymentMethod(value)}
                />

                <span>
                  <strong>{label}</strong>
                  <br />
                  <small className="muted">
                    {description}
                  </small>
                </span>
              </label>
            )
          )}
        </div>

        {/* Demo Payment Outcome */}
        <h3 style={{ marginTop: 28 }}>
          Choose demo payment result
        </h3>

        <p className="muted">
          This option is only for testing the application's
          successful and failed payment flows.
        </p>

        <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
          <label
            style={{
              display: "flex",
              gap: 10,
              alignItems: "center",
              border: demoOutcome === "SUCCESS"
                ? "2px solid #16834a"
                : "1px solid var(--line)",
              borderRadius: 10,
              padding: 14,
              cursor: "pointer"
            }}
          >
            <input
              type="radio"
              name="demoOutcome"
              value="SUCCESS"
              checked={demoOutcome === "SUCCESS"}
              onChange={() => setDemoOutcome("SUCCESS")}
            />

            <span>
              <strong>Simulate Successful Payment</strong>
              <br />
              <small className="muted">
                Payment succeeds and stock is reduced.
              </small>
            </span>
          </label>

          <label
            style={{
              display: "flex",
              gap: 10,
              alignItems: "center",
              border: demoOutcome === "FAILED"
                ? "2px solid #c0392b"
                : "1px solid var(--line)",
              borderRadius: 10,
              padding: 14,
              cursor: "pointer"
            }}
          >
            <input
              type="radio"
              name="demoOutcome"
              value="FAILED"
              checked={demoOutcome === "FAILED"}
              onChange={() => setDemoOutcome("FAILED")}
            />

            <span>
              <strong>Simulate Failed Payment</strong>
              <br />
              <small className="muted">
                Payment fails and stock remains unchanged.
              </small>
            </span>
          </label>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div
          className="error"
          role="alert"
          style={{ marginBottom: 16 }}
        >
          {error}
        </div>
      )}

      {/* Pay Button */}
      <button
        className="primary wide"
        onClick={payNow}
        disabled={busy}
      >
        {busy
          ? "Processing..."
          : `Pay ${formatPrice(total)} Now`}
      </button>

      <p
        className="muted"
        style={{ fontSize: 12, textAlign: "center", marginTop: 12 }}
      >
        Academic demonstration only. No actual payment gateway
        is connected.
      </p>
    </div>
  );
}