import { DeliveryMethod } from "@shopify/shopify-api";

const webhooks = {
  ORDERS_CREATE: {
    deliveryMethod: DeliveryMethod.Http,
    callbackUrl: "/webhooks/orders-create",
    callback: async (topic: string, shop: string, body: string) => {
      const payload = JSON.parse(body);
      console.log(`New order created from shop: ${shop}`);
      console.log(`Payload:`, payload);
      // Your order handling logic
    },
  },
};

export default webhooks;
