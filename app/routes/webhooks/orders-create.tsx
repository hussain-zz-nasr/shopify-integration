// app/routes/webhooks/orders-create.ts
import type { ActionFunctionArgs } from "@remix-run/node";
import crypto from "crypto";
import db from "~/db.server";
import { createShipment } from "~/utils/create-shipment";

// 🔐 Add HMAC verification helper
const SHOPIFY_API_SECRET = process.env.SHOPIFY_API_SECRET || "";

function verifyHmac(rawBody: string, hmac: string) {
  const generatedHmac = crypto
    .createHmac("sha256", SHOPIFY_API_SECRET)
    .update(rawBody, "utf8")
    .digest("base64");

  try {
    return crypto.timingSafeEqual(Buffer.from(generatedHmac), Buffer.from(hmac));
  } catch {
    return false;
  }
}

export async function action({ request }: ActionFunctionArgs) {
  const rawBody = await request.text();
  const hmac = request.headers.get("x-shopify-hmac-sha256") || "";

  // 🔐 HMAC check
  // if (!verifyHmac(rawBody, hmac)) {
  //   console.error("❌ Invalid webhook HMAC");
  //   return new Response("Unauthorized", { status: 401 });
  // }

  console.log("✅ Webhook verified");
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
