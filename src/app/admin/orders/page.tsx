
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/money";
import OrderManager from "./order-manager";

export const dynamic = "force-dynamic";

export default async function AdminOrders() {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  const orders = await prisma.order.findMany({
    include: {
      user: true,
      items: {
        include: {
          product: true,
        },
      },
      payments: {
        orderBy: {
          createdAt: "desc",
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="container">
      <div className="eyebrow">Fulfilment</div>

      <h1 style={{ fontFamily: "Manrope" }}>Orders</h1>

      {!orders.length ? (
        <p className="muted">No orders received yet.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Delivery Address</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment Details</th>
                <th>Order Status</th>
                <th>Update</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    #{order.id.slice(-8).toUpperCase()}
                  </td>

                  <td>
                    {order.user.name}
                    <br />
                    {order.user.email}
                  </td>

                  <td style={{ minWidth: 200 }}>
                    {order.fullName ? (
                      <>
                        <strong>{order.fullName}</strong>
                        <br />
                        Phone: {order.phone}
                        <br />
                        {order.locality || "Locality not available"}
                        <br />
                        {order.city}, {order.state}
                        <br />
                        {order.postalCode}
                        <br />
                        {order.country}
                      </>
                    ) : (
                      <span className="muted">
                        Address not available for this order
                      </span>
                    )}
                  </td>

                  <td>
                    {order.items
                      .map(
                        (item) =>
                          `${item.product.name} × ${item.quantity}`
                      )
                      .join(", ")}
                  </td>

                  <td>{formatPrice(order.total)}</td>

                  <td>
                    {order.payments.length === 0 ? (
                      <span className="muted">
                        No payment record
                      </span>
                    ) : (
                      order.payments.map((payment) => (
                        <div
                          key={payment.id}
                          style={{
                            marginBottom: 12,
                            minWidth: 160,
                          }}
                        >
                          <strong>{payment.status}</strong>

                          <br />

                          <span>
                            Method: {payment.method}
                          </span>

                          <br />

                          <span>
                            Amount: {formatPrice(payment.amount)}
                          </span>

                          <br />

                          <small className="muted">
                            Transaction ID:
                            <br />
                            {payment.transactionId}
                          </small>
                        </div>
                      ))
                    )}
                  </td>

                  <td>{order.status}</td>

                  <td>
                    <OrderManager
                      id={order.id}
                      status={order.status}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}