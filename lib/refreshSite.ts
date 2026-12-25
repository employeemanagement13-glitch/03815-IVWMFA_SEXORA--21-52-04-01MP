import { revalidatePath, revalidateTag } from "next/cache";
import { after } from "next/server";
import { refreshProducts } from "./products";
import { pingSearchEngines } from "./indexNow";
import { bumpContentVersion } from "./contentVersion";

/** Call after any admin change so every public page shows it on the very next visit. */
export function refreshSite() {
  refreshProducts();
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  // Tell pages that are already open that there is something new.
  after(async () => {
    await bumpContentVersion();
    revalidateTag("content-version", { expire: 0 });
  });
  after(pingSearchEngines);
}
