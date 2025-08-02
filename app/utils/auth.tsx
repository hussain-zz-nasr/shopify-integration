import db from "../db.server";

export async function loginWithDbSettings(): Promise<string> {
  const settings = await db.pluginConfig.findFirst();

  if (!settings?.email || !settings?.password || !settings?.apiUrl) {
    throw new Error("Missing settings in database.");
  }

  const response = await fetch(`${settings.apiUrl}/api/Authentications/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: settings.email, password: settings.password }),
  });

  if (!response.ok) {
    throw new Error(`Login failed with status ${response.status}`);
  }

  const data = await response.json();

  // Save token to the database
  await db.pluginConfig.update({
    where: { id: settings.id },
    data: { token: data.token },
  });

  return data.token;
}
