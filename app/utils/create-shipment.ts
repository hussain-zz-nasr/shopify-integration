

import db from "../db.server";
import axios from "axios";
type ShipmentInput = {
  orderId: string;
  consigneeAddress: any;
  shipperAddress: any;
  cargo: any[];
  descriptionOfGoods: string;
  remark: string;
  
};
export async function createShipment(input: ShipmentInput) {
var validShipper = input.shipperAddress;
  const jobPayload = {
    countryName: "Bahrain",
    supplierName: "Aramex",
    shipmentDetails: "p",
    consigneeAddress: input.consigneeAddress,
    shipperAddress: validShipper,
    cargo: input.cargo,
    shipmentMethod: "Air",
    descriptionOfGoods: input.descriptionOfGoods,
    remark: input.remark,
  };
  const settings = await db.pluginConfig.findFirst();

try {
  if (!settings || !settings.apiUrl) {
    throw new Error("Plugin config settings or apiUrl not found.");
  }
const res = await axios.post(
  `${settings.apiUrl}/api/CustomerJob/create`,
  jobPayload,
  {
    headers: {
      Authorization: `Bearer ${settings.token}`,
    }
  }
  
);
  const data = res.data;

  await db.orderShipment.create({
    data: {
      orderId: input.orderId,
      airwayBill: data.airwayBill,
      safeAirwaybillNumber: data.safeAirwaybillNumber,
      status: data.status,
    },
  });
  console.log("Shipment created successfully:", data.safeAirwaybillNumber);
  //await axios.get(`https://api.safeway-xp.com/api/CustomerJob/${data.safeAirwaybillNumber}/document`);
  return data;
} catch (error) {
  if (typeof error === "object" && error !== null && "response" in error) {
    const err = error as { response?: any };
    console.error('Status:', err.response?.status);
    console.error('Data:', err.response?.data);
    console.error('Headers:', err.response?.headers);
  }
  console.error("Shipment API Error:", {
    error: error instanceof Error ? error.message : String(error),
  });
  throw new Error(`Shipment creation failed: ${error instanceof Error ? error.message : String(error)}`);
}}
