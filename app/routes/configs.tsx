import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData, useActionData, Form } from "@remix-run/react";
import {
  Page,
  Layout,
  Card,
  FormLayout,
  TextField,
  Button,
  AppProvider as PolarisProvider,
  Text,
} from "@shopify/polaris";
import en from "@shopify/polaris/locales/en.json";
import { useState } from "react";
import db from "../db.server";

// --- Server Loader ---
export async function loader({ request }: LoaderFunctionArgs) {
  const settings = await db.pluginConfig.findFirst();
  return Response.json({ settings });
}

// --- Server Action ---
type ActionResult =
  | { success: true; token?: string }
  | { error: string };

export async function action({ request }: ActionFunctionArgs): Promise<ActionResult> {
  const formData = await request.formData();
  const _action = formData.get("_action");

  if (_action === "save") {
    const email = formData.get("email")?.toString() ?? "";
    const password = formData.get("password")?.toString() ?? "";
    const apiUrl = formData.get("apiUrl")?.toString() ?? "";

    const existing = await db.pluginConfig.findFirst();
    if (existing) {
      await db.pluginConfig.update({
        where: { id: existing.id },
        data: { email, password, apiUrl },
      });
    } else {
      await db.pluginConfig.create({ data: { email, password, apiUrl } });
    }

    return { success: true };
  }

  if (_action === "login") {
    const settings = await db.pluginConfig.findFirst();
    if (!settings?.email || !settings?.password || !settings?.apiUrl) {
      return { error: "Missing settings in database." };
    }

    const response = await fetch(`${settings.apiUrl}/api/Authentications/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: settings.email, password: settings.password }),
    });

    if (!response.ok) {
      return { error: `Login failed with status ${response.status}` };
    }

    const data = await response.json();

    await db.pluginConfig.update({
      where: { id: settings.id },
      data: { token: data.token },
    });

    return { success: true, token: data.token };
  }

  return { error: "Unknown action." };
}


// --- React UI ---
export default function SettingsPage() {
  const { settings } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();

  const [email, setEmail] = useState(settings?.email ?? "");
  const [password, setPassword] = useState(settings?.password ?? "");
  const [apiUrl, setApiUrl] = useState(settings?.apiUrl ?? "");

  const wasSaveSuccess = actionData && "success" in actionData && actionData.success && !("token" in actionData);

  return (
    <PolarisProvider i18n={en}>
      <Page title="Configuration Plugin">
        <Layout>
          <Layout.Section>
            <Card>
              <Form method="post">
                <FormLayout>
                  <TextField
                    label="Email"
                    name="email"
                    value={email}
                    onChange={setEmail}
                    type="email"
                    autoComplete="email"
                    requiredIndicator
                  />
                  <TextField
                    label="Password"
                    name="password"
                    value={password}
                    onChange={setPassword}
                    type="password"
                    autoComplete="current-password"
                    requiredIndicator
                  />
                  <TextField
                    label="API Base URL"
                    name="apiUrl"
                    value={apiUrl}
                    onChange={setApiUrl}
                    autoComplete="off"
                    requiredIndicator
                  />
                  <input type="hidden" name="_action" value="save" />
                  <Button submit variant="primary" tone="success">
                    Save Settings
                  </Button>
                </FormLayout>
              </Form>

              <Form method="post" style={{ marginTop: "1rem" }}>
                <input type="hidden" name="_action" value="login" />
                <Button submit variant="primary">Login</Button>
              </Form>

              {/* Show Save Success */}
              {wasSaveSuccess && (
                <Text as="span" variant="bodyMd" tone="success">
                  Settings saved successfully.
                </Text>
              )}

              {/* Show Token if login successful */}
              {actionData && "token" in actionData && (
                <Text as="span" variant="bodyMd" tone="success">
                  Logged in with token: {actionData.token!.slice(0, 10)}...
                </Text>
              )}

              {/* Show Login/Server Error */}
              {actionData && "error" in actionData && (
                <Text as="span" variant="bodyMd" tone="critical">
                  {actionData.error}
                </Text>
              )}
            </Card>
          </Layout.Section>
        </Layout>
      </Page>
    </PolarisProvider>
  );
}

