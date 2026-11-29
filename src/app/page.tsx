import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await prisma.product.findMany({ where: { active: true }, orderBy: { createdAt: "desc" } });
  return <div className="container">
    <section className="hero">
      <div><div className="eyebrow">The NOVA collection</div><h1>Good things.<br/>Everyday living.</h1><p>Discover thoughtfully selected essentials for work, weekends and everything in between.</p><a href="#products" className="primary">Explore collection</a></div>
      <img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200" alt="Curated lifestyle collection"/>
    </section>
    <div id="products" className="section-head"><div><div className="eyebrow">Handpicked for you</div><h2>Shop our products</h2></div><span className="muted">{products.length} items</span></div>
    {products.length ? <div className="grid">{products.map(p=><Link href={`/products/${p.id}`} className="product-card" key={p.id}>
      <img src={p.image} alt={p.name}/><div className="product-info"><div className="category">{p.category}</div><h3>{p.name}</h3><div className="price">{formatPrice(p.price)}</div></div>
    </Link>)}</div> : <div className="empty"><h2>No products yet</h2><p className="muted">Add products from the admin dashboard after setting up the database.</p></div>}
  </div>;
}
