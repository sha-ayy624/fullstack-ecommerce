import Link from "next/link";

export default async function PaymentSuccess({
  searchParams
}: {
  searchParams: Promise<{ order_id?: string; method?: string }>;
}) {
  const { order_id, method } = await searchParams;
  const methodLabel = method === "CARD" ? "Credit / Debit Card (demo)" : method === "NETBANKING" ? "Net Banking (demo)" : "UPI (demo)";

  return (
    <div className="container empty">
      <div style={{ fontSize: 56, color: "#16834a" }}>✓</div>
      <div className="eyebrow">Demo payment successful</div>
      <h1 style={{ fontFamily: "Manrope" }}>Order confirmed!</h1>
      <p className="muted">Your simulated payment was accepted. Your order has been saved and inventory has been updated.</p>
      {order_id && <p><strong>Order ID:</strong> {order_id}</p>}
      <p><strong>Payment method:</strong> {methodLabel}</p>
      <p className="pill">Order status: PAID (demo)</p>
      <p className="muted" style={{ fontSize: 12 }}>This was a demonstration payment, not a real transaction.</p>
      <div className="actions" style={{ justifyContent: "center" }}>
        <Link className="primary" href="/orders">View My Orders</Link>
        <Link className="secondary" href="/">Continue Shopping</Link>
      </div>
    </div>
  );
}
