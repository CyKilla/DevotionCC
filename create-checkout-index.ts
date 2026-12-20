import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0?target=deno";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const stripe = new Stripe(Deno.env.get("sb_secret_zfdD8mNSxnWsHLbOfzjh_g_z9qPXDx5") || "", { apiVersion: "2023-10-16" });
  const { order_number, customer_email, items, shipping, discount_percent, origin } = await req.json();

  const factor = 1 - (Number(discount_percent || 0) / 100);
  const line_items = items.map((i: any) => ({
    price_data: {
      currency: "gbp",
      product_data: { name: `${i.title} (${i.size})` },
      unit_amount: Math.round(Number(i.price) * factor * 100),
    },
    quantity: i.qty,
  }));

  if (Number(shipping) > 0) {
    line_items.push({
      price_data: { currency: "gbp", product_data: { name: "UK Standard Delivery" }, unit_amount: Math.round(Number(shipping) * 100) },
      quantity: 1,
    });
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email,
    line_items,
    metadata: { order_number },
    success_url: `${origin}track.html?order=${encodeURIComponent(order_number)}&email=${encodeURIComponent(customer_email)}`,
    cancel_url: `${origin}shop.html`,
  });

  return new Response(JSON.stringify({ url: session.url }), {
    headers: { ...cors, "Content-Type": "application/json" },
  });
});
