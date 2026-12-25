"use client";
// A short fade for items of filtered admin lists. Removed items simply disappear: animating them out
// pulled them out of the layout and made them drift across the page.
import { motion } from "framer-motion";

export const Smooth = ({ children }: { children: React.ReactNode }) => <>{children}</>;

export const smoothItem = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: { duration: 0.2, ease: "easeOut" as const },
};

export { motion };
