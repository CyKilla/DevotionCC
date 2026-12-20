import { serve } from "https://deno.land/std@0.192.0/http/server.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const { order_number, customer_email, status } = await req.json();

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${Deno.env.get("RESEND_API_KEY")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Devotion Clothing <orders@yourdomain.co.uk>",
      to: [customer_email],
      subject: `Order ${order_number} Update: ${status}`,
      html: `<div style="font-family:Georgia,serif;color:#1d2b2e;max-width:520px">
        <h2>Devotion Christian Clothing</h2>
        <p>Your order <strong>${order_number}</strong> status is now: <strong>${status}</strong>.</p>
        <p>Thank you for supporting ethical Christian apparel printed in the UK.</p>
      </div>`,
    }),
  });

  return new Response(JSON.stringify({ ok: res.ok }), {
    headers: { ...cors, "Content-Type": "application/json" },
  });
});
