// // // components/users/Popover.jsx
// // import { createPortal } from 'react-dom';
// // import { motion, AnimatePresence } from 'framer-motion';
// // import { useRef } from 'react';

// // const Popover = ({ isVisible, children, position, align = "left" }) => {
// //   const ref = useRef();

// //   if (!isVisible) return null;

// //   const style = {
// //     position: 'absolute',
// //     top: position.top,
// //     left: position.left,
// //     zIndex: 50
// //   };

// //   return createPortal(
// //     <AnimatePresence>
// //       <motion.div
// //         ref={ref}
// //         initial={{ opacity: 0, y: -6 }}
// //         animate={{ opacity: 1, y: 0 }}
// //         exit={{ opacity: 0, y: -6 }}
// //         transition={{ duration: 0.2 }}
// //         className="absolute w-72 rounded-lg shadow-xl text-white dark:text-black dark:bg-white bg-[#1D2635] text-sm"
// //         style={style}
// //       >
// //         {children}
// //       </motion.div>
// //     </AnimatePresence>,
// //     document.body
// //   );
// // };

// // export default Popover;
// // components/users/Popover.jsx
// import { createPortal } from "react-dom";
// import { motion, AnimatePresence } from "framer-motion";

// /**
//  * Utilisation actuelle: <Popover isVisible position={{top,left}}>…</Popover>
//  * Ce composant est robuste si position est undefined.
//  */
// const Popover = ({
//   isVisible,
//   children,
//   position,            // { top, left } OU undefined
//   align = "left",      // non utilisé, conservé pour compat
// }) => {
//   if (!isVisible) return null;

//   const MARGIN = 8;
//   const vpW = typeof window !== "undefined" ? window.innerWidth : 1024;
//   const vpH = typeof window !== "undefined" ? window.innerHeight : 768;

//   // Valeurs sûres même si `position` est absent
//   let top =
//     typeof position?.top === "number" && !Number.isNaN(position.top)
//       ? position.top
//       : MARGIN;

//   let left =
//     typeof position?.left === "number" && !Number.isNaN(position.left)
//       ? position.left
//       : MARGIN;

//   // Petite protection pour rester à l’écran (estimation largeur/hauteur)
//   const EST_W = 288;   // ~ w-72
//   const EST_H = 360;   // hauteur estimée du contenu

//   if (left + EST_W > vpW - MARGIN) left = Math.max(MARGIN, vpW - EST_W - MARGIN);
//   if (top + EST_H > vpH - MARGIN) top = Math.max(MARGIN, vpH - EST_H - MARGIN);

//   const style = {
//     position: "fixed",  // plus fiable que absolute pour popovers
//     top,
//     left,
//     zIndex: 50,
//     width: EST_W,
//   };

//   return createPortal(
//     <AnimatePresence>
//       <motion.div
//         initial={{ opacity: 0, y: -6 }}
//         animate={{ opacity: 1, y: 0 }}
//         exit={{ opacity: 0, y: -6 }}
//         transition={{ duration: 0.2 }}
//         className="rounded-lg shadow-xl text-white dark:text-black dark:bg-white bg-[#1D2635] text-sm"
//         style={style}
//       >
//         {children}
//       </motion.div>
//     </AnimatePresence>,
//     document.body
//   );
// };

// export default Popover;
// components/users/Popover.jsx
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";

const HEADER_HEIGHT = 120; // hauteur de ton header (h-14 = 56px)

const Popover = ({
  isVisible,
  children,
  anchorRect,     // ⬅️ on utilise anchorRect maintenant
  side = "bottom",
  width = 288,
}) => {
  if (!isVisible || !anchorRect) return null;

  const MARGIN = 8;
  const vpW = window.innerWidth;
  const vpH = window.innerHeight;

  // let top = HEADER_HEIGHT + MARGIN; // 🔥 force sous le header
  let top = anchorRect.bottom + MARGIN;

  let left = anchorRect.left;

  // si popover trop à droite
  if (left + width > vpW - MARGIN) {
    left = vpW - width - MARGIN;
  }

  // protection verticale
  const EST_H = 360;
  if (top + EST_H > vpH - MARGIN) {
    top = vpH - EST_H - MARGIN;
  }

  const style = {
    position: "fixed",
    top,
    left,
    zIndex: 50,
    width,
  };

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2 }}
        className="rounded-xl shadow-2xl backdrop-blur-lg 
                   text-white dark:text-black 
                   dark:bg-white bg-[#1D2635]/95"
        style={style}
      >
        {children}
      </motion.div>
    </AnimatePresence>,
    document.body
  );
};

export default Popover;
