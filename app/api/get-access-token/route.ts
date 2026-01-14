import { getSecret } from "@/app/lib/keyvault";

export async function POST() {
  try {
    const HEYGEN_API_KEY = await getSecret("HeyGen--APIKey");
    
    const baseApiUrl = "https://api.heygen.com";

    if (!HEYGEN_API_KEY) {
      throw new Error("API key is missing from Key Vault");
    }

    const res = await fetch(`${baseApiUrl}/v1/streaming.create_token`, {
      method: "POST",
      headers: {
        "x-api-key": HEYGEN_API_KEY,
      },
    });

    console.log("Response:", res);

    const data = await res.json();

    return new Response(data.data.token, {
      status: 200,
    });
  } catch (error) {
    console.error("Error retrieving access token:", error);

    return new Response("Failed to retrieve access token", {
      status: 500,
    });
  }
}