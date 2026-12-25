"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";

/** Cross-fades between two states (for example a form and its "received" card) while the height glides. */
export default function SmoothSwap({ state, children }: { state: string; children: React.ReactNode }) {
  const inner = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | "auto">("auto");
  const [moving, setMoving] = useState(false);
  const first = useRef(state);

  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The new card is shorter than the form, so make sure it is on screen.
  useEffect(() => {
    if (state === first.current) return;
    setMoving(true);
    const id = setTimeout(() => inner.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 450);
    return () => clearTimeout(id);
  }, [state]);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div initial={false} animate={{ height }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} onAnimationComplete={() => setMoving(false)} style={{ overflow: moving ? "hidden" : "visible" }}>
        <div ref={inner} className="flow-root scroll-mt-28">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={state} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.22 }} onAnimationStart={() => setMoving(true)}>
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </MotionConfig>
  );
}
