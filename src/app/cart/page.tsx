"use client";
import { useEffect,useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/money";

type Item={productId:string;name:string;price:number;image:string;quantity:number};
export default function CartPage(){
 const [items,setItems]=useState<Item[]>([]);const [ready,setReady]=useState(false);
 useEffect(()=>{setItems(JSON.parse(localStorage.getItem("nova_cart")||"[]"));setReady(true);},[]);
 function save(next:Item[]){setItems(next);localStorage.setItem("nova_cart",JSON.stringify(next));}
 const total=items.reduce((s,i)=>s+i.price*i.quantity,0);
 if(!ready)return <div className="container">Loading cart...</div>;
 return <div className="container"><div className="eyebrow">Your selection</div><h1 style={{fontFamily:"Manrope"}}>Shopping cart</h1>{!items.length?<div className="empty"><h2>Your cart is empty</h2><p className="muted">There is nothing here. Yet.</p><Link className="primary" href="/">Continue shopping</Link></div>:<><div className="panel">{items.map(i=><div className="cart-row" key={i.productId}><img src={i.image} alt={i.name}/><div><strong>{i.name}</strong><p className="muted">{formatPrice(i.price)} each</p><button className="link-button" onClick={()=>save(items.filter(x=>x.productId!==i.productId))}>Remove</button></div><div><input className="qty" type="number" min="1" max="20" value={i.quantity} onChange={e=>save(items.map(x=>x.productId===i.productId?{...x,quantity:Math.max(1,Math.min(20,Number(e.target.value)))}:x))}/><p className="price">{formatPrice(i.price*i.quantity)}</p></div></div>)}</div><div style={{maxWidth:360,marginLeft:"auto"}}><h2>Total: {formatPrice(total)}</h2><Link className="primary wide" href="/checkout">Proceed to checkout</Link></div></>}</div>;
}
