import {redirect} from "next/navigation";
import {requireAdmin} from "@/lib/auth";
import {prisma} from "@/lib/prisma";
import ProductManager from "./product-manager";
import InventoryTable from "./inventory-table";
export const dynamic="force-dynamic";
export default async function AdminProducts(){
 const admin=await requireAdmin();if(!admin)redirect("/login");
 const products=await prisma.product.findMany({orderBy:{createdAt:"desc"}});
 return <div className="container"><div className="eyebrow">Inventory</div><h1 style={{fontFamily:"Manrope"}}>Products</h1><ProductManager/><InventoryTable products={products.map(p=>({id:p.id,name:p.name,category:p.category,price:p.price,stock:p.stock,active:p.active}))}/></div>;
}
