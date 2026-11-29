import {NextResponse} from "next/server";
import {requireAdmin} from "@/lib/auth";
import {prisma} from "@/lib/prisma";

export async function PATCH(req:Request,{params}:{params:Promise<{id:string}>}){
 const admin=await requireAdmin();if(!admin)return NextResponse.json({error:"Admin access required."},{status:403});
 const {id}=await params;const body=await req.json();
 const data: {stock?:number;active?:boolean;price?:number}={};
 if(body.stock!==undefined){if(!Number.isInteger(body.stock)||body.stock<0)return NextResponse.json({error:"Stock must be a non-negative whole number."},{status:400});data.stock=body.stock;}
 if(body.active!==undefined){if(typeof body.active!=="boolean")return NextResponse.json({error:"Invalid active value."},{status:400});data.active=body.active;}
 if(body.price!==undefined){if(!Number.isFinite(body.price)||body.price<=0)return NextResponse.json({error:"Price must be positive."},{status:400});data.price=Math.round(body.price*100);}
 if(!Object.keys(data).length)return NextResponse.json({error:"No valid fields supplied."},{status:400});
 try{return NextResponse.json(await prisma.product.update({where:{id},data}));}catch{return NextResponse.json({error:"Product not found or update failed."},{status:404});}
}
