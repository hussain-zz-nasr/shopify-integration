// import dp from "../db.server";
// import type { LoaderFunction } from '@remix-run/node';
// import axios from 'axios';  
// export const loader: LoaderFunction = async () => {
    
//     const response = await axios.get(`https://${process.env.SHOPIFY_SHOP}/admin/api/2023-04/orders.json?fields=id,order_number,customer`, {
//       headers: {
//         'X-Shopify-Access-Token': process.env.SHOPIFY_ACCESS_TOKEN
//       }
//     });
    
//      const orders = response.data.orders.map((order: any) => ({
//       id: order.id,
//       order_number: order.order_number,
//       customer: order.customer || { first_name: '', last_name: '' },

//       airwaybill:""// dp.orderShipment.findFirst({where : {orderId : order.id}, select :{ airwayBill: true} })
//       }));
//       const orderIds = orders.map((o: any) => o.id.toString());
//       const shipments = await dp.orderShipment.findMany({
//         where: {
//           orderId: { in: orderIds },
//         },
//       });
//       const ordersWithAirwaybill = orders.map((order: any) => {
//         const shipment = shipments.find(s => s.orderId === order.id.toString());
//         return {
//           id: order.id,
//           order_number: order.order_number,
//           customer: order.customer || { first_name: '', last_name: '' },
//           airwaybill: shipment?.airwayBill || '',
//         };
//       });

      



//   return ordersWithAirwaybill;
// };





import dp from "../db.server";
import type { LoaderFunction } from '@remix-run/node';
import axios from 'axios';

export const loader: LoaderFunction = async () => {
  const [shopifyOrdersRes, allShipments] = await Promise.all([
    axios.get(`https://${process.env.SHOPIFY_SHOP}/admin/api/2023-04/orders.json?fields=id,order_number,customer`, {
      headers: {
        'X-Shopify-Access-Token': process.env.SHOPIFY_ACCESS_TOKEN
      }
    }),
    dp.orderShipment.findMany()
  ]);

  const shopifyOrders = shopifyOrdersRes.data.orders;

  // Combine each order with matching shipments (if needed)
  const ordersWithShipments = shopifyOrders.map((order: any) => {
    const matchedShipments = allShipments.filter(shipment => shipment.orderId === order.id);

    return {
      id: order.id,
      order_number: order.order_number,
      customer: order.customer || { first_name: '', last_name: '' },
      shipments: matchedShipments
    };
  });

  return ordersWithShipments;
};
