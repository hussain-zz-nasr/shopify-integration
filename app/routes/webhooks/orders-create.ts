// app/routes/webhooks/orders-create.ts
import type { ActionFunctionArgs } from "@remix-run/node";
import { createShipment } from "~/utils/create-shipment";
import db from "~/db.server";

export async function action({ request }: ActionFunctionArgs) {
  const rawBody = await request.text();

  // ✅ Log raw webhook payload
  console.log("✅ Webhook triggered from Shopify");
  console.log("📦 Raw body:\n", rawBody);

  const shopifyEvent = JSON.parse(rawBody);

  const orderId = shopifyEvent.id.toString();
  console.log("🆔 Order ID:", orderId);

  // 1. Check if a shipment already exists
  const existing = await db.orderShipment.findFirst({ where: { orderId } });
  if (existing) {
    console.log("⚠️ Shipment already exists for this order.");
    return new Response("Shipment already exists", { status: 200 });
  }

  // 2. Fetch default shipper address from DB
  const shipperAddress = await db.defaultShipperAddress.findFirst();
  if (!shipperAddress) {
    console.error("❌ Missing shipper address in database");
    return new Response("Missing shipper address", { status: 400 });
  }

  // 3. Map Shopify order to consignee + cargo
  const consigneeAddress = {
    name: `${shopifyEvent.shipping_address.first_name} ${shopifyEvent.shipping_address.last_name}`,
    addressLine1: shopifyEvent.shipping_address.address1,
    addressLine2: shopifyEvent.shipping_address.address2,
    postalCode: shopifyEvent.shipping_address.zip,
    mobile: shopifyEvent.shipping_address.phone || "00000000",
    countryName: shopifyEvent.shipping_address.country,
    cityName: shopifyEvent.shipping_address.city,
  };

  const cargo = [
    {
      description: "Order items",
      quantity: shopifyEvent.line_items.length,
      weight: 1, // Placeholder
    },
  ];

  const descriptionOfGoods = shopifyEvent.line_items.map((item: any) => item.title).join(", ");
  const remark = `Order #${orderId}`;

  console.log("📦 Creating shipment with payload:", {
    orderId,
    consigneeAddress,
    shipperAddress,
    cargo,
    descriptionOfGoods,
    remark,
  });

  // 4. Call createShipment
  try {
    const result = await createShipment({
      orderId,
      consigneeAddress,
      shipperAddress,
      cargo,
      descriptionOfGoods,
      remark,
    });

    console.log("✅ Shipment created successfully:", result);
    return new Response("Shipment created", { status: 200 });
  } catch (err) {
    console.error("❌ Shipment creation error:", err);
    return new Response("Error creating shipment", { status: 500 });
  }
}
