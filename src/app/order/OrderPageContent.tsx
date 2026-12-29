"use client";

import { useSearchParams } from "next/navigation";
import TableOrderClient from "@/components/order/TableOrderClient";

export default function OrderPageContent() {
  const searchParams = useSearchParams();
  const highlightItemId = searchParams.get("highlight") ?? undefined;
  return <TableOrderClient highlightItemId={highlightItemId} />;
}
