import { Suspense } from "react";
import CareersAdmin from "./CareersAdmin";
import { Spinner } from "@/Components/admin/ui";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={<Spinner />}>
      <CareersAdmin />
    </Suspense>
  );
}
