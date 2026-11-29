import Link from "next/link";
import {redirect} from "next/navigation";
import {requireAdmin} from "@/lib/auth";
import {prisma} from "@/lib/prisma";
import {formatPrice} from "@/lib/money";
export const dynamic="force-dynamic";
export default async function AdminPage(){
 const admin=await requireAdmin();if(!admin)redirect("/login");
 const [products,orders,users,revenue]=await Promise.all([prisma.product.count(),prisma.order.count(),prisma.user.count(),prisma.order.aggregate({where:{status:{in:["PAID","PROCESSING","SHIPPED","DELIVERED"]}},_sum:{total:true}})]);
 return <div className="container"><div className="eyebrow">Store management</div><h1 style={{fontFamily:"Manrope"}}>Admin dashboard</h1><div className="admin-grid"><div className="stat">Products<strong>{products}</strong></div><div className="stat">Orders<strong>{orders}</strong></div><div className="stat">Customers<strong>{users}</strong></div><div className="stat">Paid revenue<strong>{formatPrice(revenue._sum.total||0)}</strong></div></div><div className="panel"><h2>Manage your store</h2><div className="actions"><Link className="primary" href="/admin/products">Manage products & inventory</Link><Link className="secondary" href="/admin/orders">Manage orders</Link></div></div></div>;
}
