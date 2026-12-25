import { ClerkProvider } from "@clerk/nextjs";

// Clerk's browser code is loaded only where it is needed, so public pages stay light.
export default function SignUpLayout({ children }: { children: React.ReactNode }) {
  return <ClerkProvider>{children}</ClerkProvider>;
}
