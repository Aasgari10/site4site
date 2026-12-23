---
name: customer-site
description: Turn a customer's order into their own live site — personalise a template with their name, colours, logo, texts and photos, publish it, connect the address, and hand over the panel. Use when Ali gets an order or asks how to set up a customer's site.
---

# A customer's site

Read the order in the admin ("Site orders"): template, package (basic / professional / premium = 1 / 3 / 6 months of support), contact. Prices and the deposit rule are in `packages/schema/src/site4site.ts`; the price is agreed on the phone, 30% deposit by card transfer, the card number only ever given by Ali on the phone.

## Steps

1. **Collect** from the customer: business name, logo, colours, texts (about, services/rooms/products with prices), photos, phone/WhatsApp/Instagram/address, working hours, the address they want (subdomain of site4site or their own domain).
2. **Build** in the editor from the template (the try-out the customer liked keeps their changes): texts, images (compress first), colours, pages, SEO title and description, the manager data (products, rooms, schedule…).
3. **Check** on phone and desktop: every page, forms send to the inbox, bookings/orders work end to end, no sample text or sample photos left, links and contact buttons right.
4. **Show** the finished site to the customer before it goes live; the deposit is returned if they don't like it.
5. **Publish** and connect the address. Ask Ali how he connects a customer's own domain (DNS record and certificate on the server) before doing it — confirm the steps with him the first time and write them here.
6. **Hand over**: the customer's admin login, a short walk through the panel (the panel guide helps), support period and how to reach Ali.

Keep a checklist per customer in the conversation; never put customer data in the repo.
