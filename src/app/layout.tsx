
import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "NOVA Store | Everyday essentials",
  description: "A modern full-stack e-commerce demo store.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();

  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link className="brand" href="/">
            NOVA<span>.</span>
          </Link>

          <nav>
            {user?.role === "ADMIN" ? (
              <>
                <Link href="/admin">Dashboard</Link>
                <Link href="/admin/products">Products</Link>
                <Link href="/admin/orders">Orders</Link>
              </>
            ) : (
              <>
                <Link href="/">Shop</Link>
                <Link href="/cart">Cart</Link>
                {user?.role === "CUSTOMER" && (
                  <Link href="/orders">My Orders</Link>
                )}
              </>
            )}
          </nav>

          <div className="account">
            {user ? (
              <>
                <span>
                  Hi, {user.name.split(" ")[0]}
                  {user.role === "ADMIN" && " (Admin)"}
                </span>

                <form action="/api/auth/logout" method="post">
                  <button className="link-button">
                    Logout
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link href="/login">Login</Link>
                <Link className="nav-cta" href="/register">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </header>

        <main>{children}</main>

        <footer className="footer">
          <span>© 2026 NOVA Store</span>
          <span>Thoughtful essentials. Simple shopping.</span>
        </footer>
      </body>
    </html>
  );
}