const graphUrl = (path) =>
  `https://graph.facebook.com/${process.env.WHATSAPP_API_VERSION || "v24.0"}/${path}`;
const graphRequest = async (url, options) => {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(
      data.error?.message || "WhatsApp Business API request failed.",
    );
    error.statusCode = response.status;
    throw error;
  }
  return data;
};

const sendInvoiceDocument = async ({
  mobile,
  invoiceBuffer,
  invoiceName,
  caption,
}) => {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN,
    phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!accessToken || !phoneNumberId) {
    const error = new Error(
      "WhatsApp Business API is not configured. Add WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID to backend/.env.",
    );
    error.statusCode = 503;
    throw error;
  }
  const form = new FormData();
  form.append("messaging_product", "whatsapp");
  form.append(
    "file",
    new Blob([invoiceBuffer], { type: "application/pdf" }),
    invoiceName,
  );
  const media = await graphRequest(graphUrl(`${phoneNumberId}/media`), {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
    body: form,
  });
  const recipient = String(mobile || "").replace(/\D/g, "");
  if (!/^\d{10,15}$/.test(recipient))
    throw new Error("The customer's mobile number is invalid for WhatsApp.");
  return graphRequest(graphUrl(`${phoneNumberId}/messages`), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: recipient,
      type: "document",
      document: { id: media.id, filename: invoiceName, caption },
    }),
  });
};
module.exports = { sendInvoiceDocument };
