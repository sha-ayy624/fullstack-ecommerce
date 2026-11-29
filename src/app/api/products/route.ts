import {NextResponse} from "next/server";
import {prisma} from "@/lib/prisma";
import {requireAdmin} from "@/lib/auth";
export async function GET(){const products=await prisma.product.findMany({where:{active:true},orderBy:{createdAt:"desc"}});return NextResponse.json(products);}
export async function POST(req:Request){
 const admin=await requireAdmin();if(!admin)return NextResponse.json({error:"Admin access required."},{status:403});
 try{
  const body=await req.json();const {name,description,price,image,category,stock}=body;
  if(!name||!description||!image||!category||!Number.isFinite(price)||price<=0||!Number.isInteger(stock)||stock<0)return NextResponse.json({error:"Please provide valid product details."},{status:400});
  const slug=String(name).toLowerCase().trim().replace(/[^a-z0-9]+/g,"-")+"-"+Date.now().toString(36);
  const product=await prisma.product.create({data:{name,slug,description,price:Math.round(price*100),image,category,stock}});
  return NextResponse.json(product,{status:201});
 }catch{return NextResponse.json({error:"Could not create product."},{status:500});}
}
