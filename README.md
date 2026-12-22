# Foodie Express

Foodie Express is a frontend-only React demo. Use fictional account, contact and delivery information. Browser LocalStorage holds accounts, orders, assignments and notifications. Use the same browser profile and exact site URL for all three roles.

## Run locally

```powershell
npm install
npm run dev
```

Open the Local URL printed by Vite. If the workspace already has its local dependencies and the registry is unavailable, set `$env:FOODIE_OFFLINE_BUILD = "1"` before running Vite. This enables the existing routing and chart fallbacks if their packages are unavailable. Use `npm run build` to compile production assets.

| Role | Demo email | Demo password | Landing route |
| --- | --- | --- | --- |
| Admin | admin@foodieexpress.com | admin123 | /admin/dashboard |
| Customer | customer@foodieexpress.com | customer123 | /customer/home |
| Rider | rider@foodieexpress.com | rider123 | /rider/dashboard |

Use Login and select a demo role to fill its credentials. Public registration creates Customers. Use **Admin → Riders → Add Rider** to create additional Rider demo accounts.

## Walk through an order

1. As **Customer**, add food to the cart, check out using fictional delivery details, and use Cash on Delivery. Save the order reference.
2. Sign out and sign in as **Admin**. In **Orders**, find the reference, accept the order, then open **View Details** and choose **Mark Preparing**.
3. Assign **Gabriel Santos** from Orders or Deliveries. In the order details, mark the order **Ready for Pickup**.
4. Sign in as **Rider**. Make sure availability is **Online**, then accept the order under **Assigned Deliveries**. Open **Active Delivery**, confirm pickup, and start delivery.
5. Sign back in as **Customer** and open **My Orders → Track Order**. Check the Rider Information card and **Out for Delivery**.
6. Sign in as **Rider** again. Mark the delivery as delivered, confirm simulated cash collection, and optionally enter notes. Review **History** and **Earnings**.
7. As **Admin**, find the delivered order in **Orders**, **Deliveries**, and **Sales Reports**. As **Customer**, verify it in **My Orders → Completed**.

To test reassignment, create another order and decline its pending assignment with a reason. Admin can find the attempt under **Declined Assignments** and send it to another rider. An order can be reassigned before pickup. An offline rider cannot accept an assignment. Only one accepted delivery may be active per rider.

## Project structure

- `src/routes` — App routes and simulated role guards
- `src/layouts` — Customer, Admin, and Rider page layouts
- `src/pages/rider` and `src/components/rider` — Rider dashboard, deliveries, history, earnings, profile, and shared delivery controls
- `src/pages/admin` and `src/components/admin` — Rider accounts, dispatch screens and reusable admin controls
- `src/components/customer` — Customer delivery timeline and rider information
- `src/context/Store.jsx` — Shared React Context, browser storage and cross-tab synchronization
- `src/utils/delivery.js` — Order and delivery transitions, notifications, migration and earnings
- `src/data/mockRiders.js` — Fictional rider accounts

Existing browser data is migrated in place on the next save. Previous order, cart and account records are retained. The former Ready for Delivery label is normalized to Ready for Pickup. Historical completed orders remain in Sales Reports with no inferred rider earnings.


Legacy in-progress deliveries without a rider record are available for dispatch from Ready for Pickup. Their former status is retained in order history.

Run workflow regression checks with `node --test tests/delivery.test.mjs`.
