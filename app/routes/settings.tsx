import { LoaderFunctionArgs, ActionFunctionArgs } from "@remix-run/node";
import { useLoaderData, Form, useActionData } from "@remix-run/react";
import {
  Page, Layout, Card, FormLayout, TextField, Button,
  AppProvider as PolarisProvider, Text,
} from "@shopify/polaris";
import en from "@shopify/polaris/locales/en.json";
import { useState } from "react";
import db from "../db.server";

// --- Loader ---
export async function loader({ request }: LoaderFunctionArgs) {
  const shipper = await db.defaultShipperAddress.findFirst();
  return Response.json({ shipper });
}

// --- Action ---
type ActionResult =
  | { success: true }
  | { error: string };

export async function action({ request }: ActionFunctionArgs): Promise<ActionResult> {
  const formData = await request.formData();
  const input = {
    name: formData.get("name")?.toString() ?? "",
    addressLine1: formData.get("addressLine1")?.toString() ?? "",
    addressLine2: formData.get("addressLine2")?.toString() || null,
    addressLine3: formData.get("addressLine3")?.toString() || null,
    postalCode: formData.get("postalCode")?.toString() || null,
    phone: formData.get("phone")?.toString() || null,
    mobile: formData.get("mobile")?.toString() ?? "",
    companyName: formData.get("companyName")?.toString() || null,
    countryName: "Bahrain", // fixed
    cityName: formData.get("cityName")?.toString() ?? "",
    stateName: formData.get("stateName")?.toString() || null,
    email: formData.get("email")?.toString() ?? "", // ✅ added
  };
  

  try {
    const existing = await db.defaultShipperAddress.findFirst();
    if (existing) {
      await db.defaultShipperAddress.update({ where: { id: existing.id }, data: input });
    } else {
      await db.defaultShipperAddress.create({ data: input });
    }
    return { success: true };
  } catch (err) {
    console.error("Error saving address:", err);
    return { error: "Failed to save address." };
  }
}

// --- UI ---
export default function SettingsPage() {
    const { shipper } = useLoaderData<typeof loader>();
    const actionData = useActionData<typeof action>();

    const [name, setName] = useState(shipper?.name ?? "");
    const [addressLine1, setAddressLine1] = useState(shipper?.addressLine1 ?? "");
    const [addressLine2, setAddressLine2] = useState(shipper?.addressLine2 ?? "");
    const [addressLine3, setAddressLine3] = useState(shipper?.addressLine3 ?? "");
    const [postalCode, setPostalCode] = useState(shipper?.postalCode ?? "");
    const [phone, setPhone] = useState(shipper?.phone ?? "");
    const [mobile, setMobile] = useState(shipper?.mobile ?? "");
    const [email, setEmail] = useState(shipper?.email ?? "");

    const [companyName, setCompanyName] = useState(shipper?.companyName ?? "");
    const [cityName, setCityName] = useState(shipper?.cityName ?? "");
    const [stateName, setStateName] = useState(shipper?.stateName ?? "");

    return (
        <PolarisProvider i18n={en}>
            <Page title="Store Address">
                <Layout>
                    <Layout.Section>
                        <Card>
                            <Form method="post">
                                <FormLayout>
                                    {/* Required Fields */}
                                    <TextField
                                        label="Name"
                                        name="name"
                                        value={name}
                                        onChange={setName}
                                        autoComplete="name"
                                        requiredIndicator
                                    />
                                    <TextField
                                        label="Company Name"
                                        name="companyName"
                                        value={companyName}
                                        onChange={setCompanyName}
                                        autoComplete="organization"
                                        requiredIndicator
                                    />
                                    <input type="hidden" name="countryName" value="Bahrain" />
                                    <TextField
                                        label="Country"
                                        name="countryName_display"
                                        value="Bahrain"
                                        onChange={() => { }}
                                        disabled
                                        autoComplete="country"
                                    />
                                    <TextField
                                        label="State"
                                        name="stateName"
                                        value={stateName}
                                        onChange={setStateName}
                                        autoComplete="address-level1"
                                    />
                                    <TextField
                                        label="City"
                                        name="cityName"
                                        value={cityName}
                                        onChange={setCityName}
                                        autoComplete="address-level2"
                                        requiredIndicator
                                    />
                                    <TextField
                                        label="Address Line 1"
                                        name="addressLine1"
                                        value={addressLine1}
                                        onChange={setAddressLine1}
                                        autoComplete="address-line1"
                                        requiredIndicator
                                    />
                                    <TextField
                                        label="Address Line 2"
                                        name="addressLine2"
                                        value={addressLine2}
                                        onChange={setAddressLine2}
                                        autoComplete="address-line2"
                                    />
                                    <TextField
                                        label="Address Line 3"
                                        name="addressLine3"
                                        value={addressLine3}
                                        onChange={setAddressLine3}
                                        autoComplete="address-line3"
                                    />
                                    <TextField
                                        label="Postal Code"
                                        name="postalCode"
                                        value={postalCode}
                                        onChange={setPostalCode}
                                        autoComplete="postal-code"
                                    />
                                    <TextField
                                        label="Mobile"
                                        name="mobile"
                                        value={mobile}
                                        onChange={setMobile}
                                        autoComplete="tel"
                                        requiredIndicator
                                    />
                                    <TextField
                                        label="Phone"
                                        name="phone"
                                        value={phone}
                                        onChange={setPhone}
                                        autoComplete="tel"
                                    />
                                    <TextField
                                        label="Email"
                                        name="email"
                                        value={email}
                                        onChange={setEmail}
                                        autoComplete="email"
                                        requiredIndicator
                                    />

                                    <Button submit variant="primary" tone="success">
                                        Save Address
                                    </Button>

                                    {actionData && "success" in actionData && (
                                        <Text as="span" variant="bodyMd" tone="success">
                                            ✅ Address saved successfully.
                                        </Text>
                                    )}

                                    {actionData && "error" in actionData && (
                                        <Text as="span" variant="bodyMd" tone="critical">
                                            ❌ {actionData.error}
                                        </Text>
                                    )}
                                </FormLayout>
                            </Form>

                        </Card>
                    </Layout.Section>
                </Layout>
            </Page>
        </PolarisProvider>
    );
}
