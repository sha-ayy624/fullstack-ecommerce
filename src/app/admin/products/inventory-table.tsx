"use client";
import {useState} from "react";
import {formatPrice} from "@/lib/money";
type Product={id:string;name:string;category:string;price:number;stock:number;active:boolean};
export default function InventoryTable({products}:{products:Product[]}){
 const [rows,setRows]=useState(products);const [message,setMessage]=useState("");
 async function update(id:string,data:Record<string,unknown>){setMessage("");const r=await fetch(`/api/products/${id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});const result=await r.json();if(!r.ok){setMessage(result.error||"Update failed");return;}setRows(old=>old.map(p=>p.id===id?{...p,...result,price:result.price}:p));setMessage("Inventory updated.");}
 return <div className="table-wrap"><h2>Inventory management</h2>{message&&<p className="success">{message}</p>}<table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead><tbody>{rows.map(p=><tr key={p.id}><td>{p.name}</td><td>{p.category}</td><td>{formatPrice(p.price)}</td><td><input aria-label={`Stock for ${p.name}`} className="qty" type="number" min="0" defaultValue={p.stock} onBlur={e=>{const stock=Number(e.target.value);if(stock!==p.stock)update(p.id,{stock});}}/></td><td>{p.active?"Active":"Hidden"}</td><td><button className="secondary" onClick={()=>update(p.id,{active:!p.active})}>{p.active?"Hide":"Activate"}</button></td></tr>)}</tbody></table></div>;
}
