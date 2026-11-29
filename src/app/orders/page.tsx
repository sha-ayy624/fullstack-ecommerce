import Link from "next/link";
import {getCurrentUser} from "@/lib/auth";
import {prisma} from "@/lib/prisma";
import {formatPrice} from "@/lib/money";
import {redirect} from "next/navigation";
export const dynamic="force-dynamic";
export default async function OrdersPage(){
 const user=await getCurrentUser();if(!user)redirect("/login");
 const orders=await prisma.order.findMany({where:{userId:user.id},include:{items:{include:{product:true}}},orderBy:{createdAt:"desc"}});
 return <div className="container"><div className="eyebrow">Your account</div><h1 style={{fontFamily:"Manrope"}}>My orders</h1>{!orders.length?<div className="empty"><h2>No orders yet</h2><Link className="primary" href="/">Start shopping</Link></div>:orders.map(o=><div className="panel" key={o.id}><div className="row" style={{display:"flex",justifyContent:"space-between"}}><strong>Order #{o.id.slice(-8).toUpperCase()}</strong><span className="pill">{o.status}</span></div><p className="muted">{o.createdAt.toLocaleDateString("en-IN")}</p>{o.items.map(i=><p key={i.id}>{i.product.name} × {i.quantity}</p>)}<strong>Total: {formatPrice(o.total)}</strong></div>)}</div>;
}
