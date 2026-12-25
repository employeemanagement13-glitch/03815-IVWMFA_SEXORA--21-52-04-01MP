import { redirect } from "next/navigation";

// The old "Opportunities" screen is now part of Careers.
export default function OpportunitiesRedirect() {
  redirect("/admin/careers");
}
