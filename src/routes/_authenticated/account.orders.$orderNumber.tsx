import { createFileRoute, Link, redirect } from "@tanstack/react-router";

// Redirect /account/orders/:number -> /order/:number (full page)
export const Route = createFileRoute("/_authenticated/account/orders/$orderNumber")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/order/$orderNumber", params: { orderNumber: params.orderNumber } });
  },
  component: () => null,
});
