import {NextResponse} from "next/server";
import {requireAdmin} from "@/lib/auth";
import {prisma} from "@/lib/prisma";
const allowed=["PENDING","PAID","PROCESSING","SHIPPED","DELIVERED","CANCELLED"] as const;
export async function PATCH(req:Request,{params}:{params:Promise<{id:string}>}){
 const admin=await requireAdmin();if(!admin)return NextResponse.json({error:"Admin access required."},{status:403});
 const {id}=await params;const {status}=await req.json();
 if(!allowed.includes(status))return NextResponse.json({error:"Invalid order status."},{status:400});
 const order=await prisma.order.update({where:{id},data:{status}});return NextResponse.json(order);
}
