"use client";
import { useState } from "react";
type Product={id:string;name:string;price:number;image:string;stock:number};
export default function AddToCart({product}:{product:Product}) {
  const [qty,setQty]=useState(1);const [message,setMessage]=useState("");
  function add(){const cart=JSON.parse(localStorage.getItem("nova_cart")||"[]");const found=cart.find((x:{productId:string})=>x.productId===product.id);if(found)found.quantity=Math.min(product.stock,found.quantity+qty);else cart.push({productId:product.id,name:product.name,price:product.price,image:product.image,quantity:qty});localStorage.setItem("nova_cart",JSON.stringify(cart));setMessage("Added to cart.");}
  return <><div className="actions"><input className="qty" type="number" min="1" max={Math.max(1,product.stock)} value={qty} onChange={e=>setQty(Math.max(1,Math.min(product.stock,Number(e.target.value))))}/><button className="primary" onClick={add} disabled={product.stock<1}>Add to cart</button></div>{message&&<p className="success">{message} <a href="/cart">View cart</a></p>}</>;
}
