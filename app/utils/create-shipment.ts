// app/utils/createShipment.server.ts
import db from "../db.server";

type ShipmentInput = {
  orderId: string;
  consigneeAddress: any;
  shipperAddress: any;
  cargo: any[];
  descriptionOfGoods: string;
  remark: string;
};

export async function createShipment(input: ShipmentInput) {
  const jobPayload = {
    countryName: "Bahrain",
    supplierName: "Aramex",
    shipmentDetails: "p",
    consigneeAddress: input.consigneeAddress,
    shipperAddress: input.shipperAddress,
    cargo: input.cargo,
    shipmentMethod: "Air",
    descriptionOfGoods: input.descriptionOfGoods,
    remark: input.remark,
  };

  const apiUrl = "https://api.safeway-xp.com/api/CustomerJob/create";
  const res = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(jobPayload),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Shipment creation failed: ${errorText}`);
  }

  const data = await res.json();

  await db.orderShipment.create({
    data: {
      orderId: input.orderId,
      airwayBill: data.airwayBill,
      safeAirwaybillNumber: data.safeAirwaybillNumber,
      status: data.status,
    },
  });

  return data;
}
