import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/money";
import AddToCart from "./add-to-cart";

export const dynamic = "force-dynamic";

export default async function ProductPage({params}:{params:Promise<{id:string}>}) {
  const {id}=await params; const product=await prisma.product.findUnique({where:{id,active:true}});
  if(!product) notFound();
  return <div className="container product-detail"><img src={product.image} alt={product.name}/><div><div className="eyebrow">{product.category}</div><h1>{product.name}</h1><div className="price" style={{fontSize:24}}>{formatPrice(product.price)}</div><p className="muted" style={{lineHeight:1.8}}>{product.description}</p><p className="muted">{product.stock>0?`${product.stock} available in stock`:"Currently out of stock"}</p><AddToCart product={{id:product.id,name:product.name,price:product.price,image:product.image,stock:product.stock}}/></div></div>;
}
