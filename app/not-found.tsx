import { ButtonLink } from "@/Components/site/ui";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-page px-5 text-center">
      <p className="text-sm font-semibold text-brand-ink">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-ink">This page could not be found</h1>
      <div className="mt-7">
        <ButtonLink href="/">Back to home</ButtonLink>
      </div>
    </div>
  );
}
