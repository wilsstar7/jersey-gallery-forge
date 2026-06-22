import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { checkIsAdmin } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin")({
  ssr: false,
  beforeLoad: async () => {
    try {
      const res = await checkIsAdmin();
      if (!res.isAdmin) throw redirect({ to: "/account" });
    } catch (e: any) {
      if (e?.options?.to) throw e;
      throw redirect({ to: "/account" });
    }
  },
  component: () => <Outlet />,
});
