# RentEase frontend audit

## Working and already connected

- React Router routes the guest, listing, customer, provider/broker, admin, and sign-in pages. `RoleGuard` separates customer and provider dashboards.
- `listingService` connects listing discovery, listing details, broker listing creation, and image uploads to the backend API.
- `catalogService` connects city, locality, and category options to backend catalog endpoints.
- Booking screens connect to booking APIs; customers can view/cancel their requests and providers can accept/reject pending requests.
- Wishlist and compare state are available in the existing frontend.
- Map and listing detail components exist.

## Partially implemented / needs improvement

- The homepage and discovery UI contain Bengaluru-only location options and static city/listing claims, despite dynamic catalog APIs being available.
- Sign-in was changed to phone OTP although the requested no-cost, existing flow is email/password; this also relied on endpoints unavailable in the local app.
- Dashboard information exists but is presented as generic cards/tabs rather than separate customer and broker workspaces.
- Listing forms have API wiring and category-dependent fields, but need clearer section hierarchy and responsive polish.
- Search filters have useful category controls but have hardcoded location defaults and inconsistent styling.
- Some listing cards use a stock-photo fallback and review display even when there is no genuine data.

## Missing or not supported by current APIs

- Real ratings/reviews, payments, generated agreements, and some trust/escrow claims are not backed by working services in this frontend; the interface should say so instead of implying these are active.
- Recently viewed history and broker view analytics are not backed by an evident API.
- Listing edit/deactivate support is not evident in the current listing service/API.

## Redesign scope

Keep the current React, TypeScript, Vite, Tailwind, routes, API services, role guards, listing flows, and booking flows. Apply the warm RentEase palette and improve guest discovery, listing cards, sign-in, search, and role-specific dashboard presentation without fabricating data.

## Delivered in this redesign

- Replaced the fixed-city homepage and filters with the backend city/locality catalog.
- Restored the frontend email/password form and removed its phone OTP UI.
- Reworked the guest landing page, shared navigation/footer, listing cards, customer workspace, provider workspace, and listing map presentation to use the warm palette.
- Booking submission now requests `PENDING` status and no longer presents a mock payment gateway, synthetic transaction ID, promotional codes, or escrow claims.
- Cards omit ratings without review records and show a neutral image state when no listing photo exists.
- `npm run lint` and `npm run build` pass. The Vite build reports an existing large-chunk advisory (>500 kB).

The backend was left untouched as required. The frontend still requires working `/v1/auth/login` and `/v1/auth/register` backend endpoints for email/password authentication; these API calls were not live-tested in this frontend-only pass.
