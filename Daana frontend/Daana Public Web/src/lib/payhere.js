export function redirectToPayHere(checkout) {
  if (!checkout?.payHereUrl) {
    throw new Error("Missing PayHere checkout URL");
  }

  const form = document.createElement("form");
  form.method = "POST";
  form.action = checkout.payHereUrl;
  form.style.display = "none";

  const fields = {
    merchant_id: checkout.merchantId,
    return_url: checkout.returnUrl,
    cancel_url: checkout.cancelUrl,
    notify_url: checkout.notifyUrl,
    order_id: checkout.orderId,
    items: checkout.items,
    currency: checkout.currency,
    amount: checkout.amount,
    first_name: checkout.firstName,
    last_name: checkout.lastName,
    email: checkout.email,
    phone: checkout.phone,
    address: checkout.address,
    city: checkout.city,
    country: checkout.country,
    hash: checkout.hash,
    custom_1: checkout.custom1,
    custom_2: checkout.custom2,
  };

  Object.entries(fields).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = key;
    input.value = String(value);
    form.appendChild(input);
  });

  document.body.appendChild(form);
  form.submit();
}
