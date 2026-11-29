
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const paymentMethods = ["UPI", "CARD", "NETBANKING"] as const;
const paymentOutcomes = ["SUCCESS", "FAILED"] as const;

export async function POST(req: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "Please sign in before checkout." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();

    const items = body.items;
    const paymentMethod = body.paymentMethod;
    const demoOutcome = body.demoOutcome ?? "SUCCESS";
    const rawAddress = body.deliveryAddress;

    // Validate delivery address.
    const addressFields = [
      "fullName",
      "phone",
      "address",
      "locality",
      "city",
      "state",
      "postalCode",
      "country"
    ] as const;

    if (
      !rawAddress ||
      typeof rawAddress !== "object" ||
      addressFields.some(
        (field) =>
          typeof rawAddress[field] !== "string" ||
          !rawAddress[field].trim()
      )
    ) {
      return NextResponse.json(
        { error: "Please provide your complete delivery address." },
        { status: 400 }
      );
    }

    const deliveryAddress = {
      fullName: rawAddress.fullName.trim(),
      phone: rawAddress.phone.trim(),
      address: rawAddress.address.trim(),
      locality: rawAddress.locality.trim(),
      city: rawAddress.city.trim(),
      state: rawAddress.state.trim(),
      postalCode: rawAddress.postalCode.trim(),
      country: rawAddress.country.trim()
    };

    if (
      deliveryAddress.fullName.length < 2 ||
      deliveryAddress.fullName.length > 100
    ) {
      return NextResponse.json(
        { error: "Please enter a valid full name." },
        { status: 400 }
      );
    }

    if (!/^[0-9]{10}$/.test(deliveryAddress.phone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    if (
      deliveryAddress.country.toLowerCase() === "india" &&
      !/^[0-9]{6}$/.test(deliveryAddress.postalCode)
    ) {
      return NextResponse.json(
        { error: "Please enter a valid 6-digit Indian PIN code." },
        { status: 400 }
      );
    }

    if (
      addressFields.some(
        (field) => deliveryAddress[field].length > 250
      )
    ) {
      return NextResponse.json(
        { error: "One or more address fields are too long." },
        { status: 400 }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    if (!paymentMethods.includes(paymentMethod)) {
      return NextResponse.json(
        { error: "Please select a valid payment method." },
        { status: 400 }
      );
    }

    if (!paymentOutcomes.includes(demoOutcome)) {
      return NextResponse.json(
        { error: "Invalid demo payment outcome." },
        { status: 400 }
      );
    }

    // Combine repeated product IDs and validate quantities.
    const quantities = new Map<string, number>();

    for (const item of items) {
      if (
        !item ||
        typeof item.productId !== "string" ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return NextResponse.json(
          { error: "Invalid cart details." },
          { status: 400 }
        );
      }

      quantities.set(
        item.productId,
        (quantities.get(item.productId) ?? 0) + item.quantity
      );
    }

    // Create a pending order and payment record.
    const { order, payment } = await prisma.$transaction(async (tx) => {
      const productIds = [...quantities.keys()];

      const products = await tx.product.findMany({
        where: {
          id: { in: productIds },
          active: true
        }
      });

      if (products.length !== productIds.length) {
        throw new Error("One or more products are unavailable.");
      }

      const orderItems = products.map((product) => {
        const quantity = quantities.get(product.id)!;

        if (quantity > product.stock) {
          throw new Error(
            `Insufficient stock for ${product.name}. Available: ${product.stock}`
          );
        }

        return {
          productId: product.id,
          quantity,
          unitPrice: product.price
        };
      });

      const total = orderItems.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0
      );

      const newOrder = await tx.order.create({
        data: {
          userId: user.id,
          total,
          status: "PENDING",

          // Save delivery address with the order.
          ...deliveryAddress,

          items: {
            create: orderItems
          }
        }
      });

      const newPayment = await tx.payment.create({
        data: {
          orderId: newOrder.id,
          method: paymentMethod,
          amount: total,
          status: "PENDING",
          transactionId: `DEMO-${randomUUID()}`
        }
      });

      return {
        order: newOrder,
        payment: newPayment
      };
    });

    // Simulate a failed payment.
    if (demoOutcome === "FAILED") {
      await prisma.$transaction([
        prisma.payment.update({
          where: { id: payment.id },
          data: { status: "FAILED" }
        }),
        prisma.order.update({
          where: { id: order.id },
          data: { status: "CANCELLED" }
        })
      ]);

      return NextResponse.json({
        success: true,
        paymentStatus: "FAILED",
        orderId: order.id,
        paymentId: payment.id,
        message: "Demo payment failed. No stock was deducted."
      });
    }

    // Simulate a successful payment and deduct stock.
    try {
      await prisma.$transaction(async (tx) => {
        const orderItems = await tx.orderItem.findMany({
          where: { orderId: order.id }
        });

        for (const item of orderItems) {
          const result = await tx.product.updateMany({
            where: {
              id: item.productId,
              active: true,
              stock: { gte: item.quantity }
            },
            data: {
              stock: { decrement: item.quantity }
            }
          });

          if (result.count !== 1) {
            throw new Error("STOCK_CHANGED");
          }
        }

        await tx.payment.update({
          where: { id: payment.id },
          data: { status: "SUCCESS" }
        });

        await tx.order.update({
          where: { id: order.id },
          data: { status: "PAID" }
        });
      });
    } catch (error) {
      if (error instanceof Error && error.message === "STOCK_CHANGED") {
        await prisma.$transaction([
          prisma.payment.update({
            where: { id: payment.id },
            data: { status: "FAILED" }
          }),
          prisma.order.update({
            where: { id: order.id },
            data: { status: "CANCELLED" }
          })
        ]);

        return NextResponse.json(
          {
            success: true,
            paymentStatus: "FAILED",
            orderId: order.id,
            paymentId: payment.id,
            message: "Stock changed during checkout. Please try again."
          },
          { status: 409 }
        );
      }

      throw error;
    }

    return NextResponse.json({
      success: true,
      paymentStatus: "SUCCESS",
      orderId: order.id,
      paymentId: payment.id,
      transactionId: payment.transactionId,
      message: "Demo payment successful."
    });

  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to complete checkout."
      },
      { status: 400 }
    );
  }
}
