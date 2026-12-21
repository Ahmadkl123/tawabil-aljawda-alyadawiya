import { redirect } from "next/navigation";
import { identity } from "@/lib/auth";
import { query, store, orders } from "@/lib/db";
import type { Lang } from "@/lib/model";
import type { AdminData } from "@/lib/admin";
import Dashboard from "@/components/dashboard";
export const metadata = {
  title: "Jawda | Administration",
  robots: { index: false, follow: false },
};
export default async function Admin({
  params,
}: {
  params: Promise<{ lang: Lang }>;
}) {
  const { lang } = await params;
  const u = await identity();
  if (!u?.is_admin) redirect("/" + lang + "/compte");
  const [s, history, customers, coupons, reviews, official] = await Promise.all(
    [
      store(true),
      orders(),
      query<AdminData["customers"][number]>(
        "select * from customers order by name",
      ),
      query<AdminData["coupons"][number]>("select * from coupons order by id"),
      query<AdminData["reviews"][number]>(
        "select * from reviews order by verified,id",
      ),
      query<{ id: string }>(
        "select id from product_drafts where image is not null order by id",
      ),
    ],
  );
  return (
    <Dashboard
      data={{
        s,
        orders: history,
        customers,
        coupons,
        reviews,
        officialIds: official.map((row) => row.id),
      }}
      l={lang}
    />
  );
}
