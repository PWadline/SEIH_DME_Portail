// components/users/Popover.jsx

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";

const Popover = ({
  isVisible,
  anchorRect,       // DOMRect de l’icône (notif/profil)
  triggerRef,
  onClose,
  side = "right",
  width = 300,
  margin = 8,
  children,
}) => {
  const popRef = useRef(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  /* ================= Close on Outside Click ================= */
  useEffect(() => {
    if (!isVisible) return;

    const onDown = (e) => {
      const pop = popRef.current;
      const trigger = triggerRef?.current;

      if (
        pop &&
        !pop.contains(e.target) &&
        trigger &&
        !trigger.contains(e.target)
      ) {
        onClose?.();
      }
    };

    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [isVisible, onClose, triggerRef]);

  /* ================= Close on Resize ================= */
  useEffect(() => {
    if (!isVisible) return;

    const close = () => onClose?.();

    window.addEventListener("resize", close);
    return () => window.removeEventListener("resize", close);
  }, [isVisible, onClose]);

  /* ================= Position Calculation ================= */
  useLayoutEffect(() => {
    if (!isVisible || !anchorRect) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const popW = width;
    const popH = Math.min(360, vh - margin * 2);

    let left =
      side === "left"
        ? anchorRect.left - margin - popW
        : anchorRect.right + margin;

    let top = anchorRect.bottom + margin;

    // Clamp inside viewport
    left = Math.max(margin, Math.min(left, vw - popW - margin));
    top = Math.max(margin, Math.min(top, vh - popH - margin));

    setPos({ top, left });
  }, [isVisible, anchorRect, side, width, margin]);

  if (!isVisible || !anchorRect) return null;

  const style = {
    position: "fixed",
    top: pos.top,
    left: pos.left,
    width,
    maxHeight: `calc(100vh - ${margin * 2}px)`,
    overflowY: "auto", // scroll interne autorisé
    zIndex: 9999,
  };

  return createPortal(
    <AnimatePresence>
      <motion.div
        ref={popRef}
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.18 }}
        className="
          rounded-2xl
          text-white dark:text-black
          bg-[#1D2635] dark:bg-[#7F9AE5]/20
          shadow-[0_4px_20px_rgba(0,0,0,0.4)]
          backdrop-blur-xl
          overflow-hidden
        "
        style={style}
      >
        {children}
      </motion.div>
    </AnimatePresence>,
    document.body
  );
};

export default Popover;
