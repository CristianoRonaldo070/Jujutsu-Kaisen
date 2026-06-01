import { motion } from "framer-motion";

export function AnimatedBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-grid">
      <motion.div
        className="absolute -top-40 -left-40 w-[40rem] h-[40rem] rounded-full"
        style={{
          background:
            "radial-gradient(circle, oklch(0.7 0.22 250 / 0.35), transparent 70%)",
          filter: "blur(40px)",
        }}
        animate={{ x: [0, 80, -40, 0], y: [0, 40, -20, 0] }}
        transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-1/2 -right-32 w-[32rem] h-[32rem] rounded-full"
        style={{
          background:
            "radial-gradient(circle, oklch(0.85 0.18 195 / 0.28), transparent 70%)",
          filter: "blur(50px)",
        }}
        animate={{ x: [0, -60, 40, 0], y: [0, -40, 60, 0] }}
        transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-40 left-1/3 w-[34rem] h-[34rem] rounded-full"
        style={{
          background:
            "radial-gradient(circle, oklch(0.62 0.26 20 / 0.25), transparent 70%)",
          filter: "blur(60px)",
        }}
        animate={{ x: [0, -50, 30, 0], y: [0, -30, 20, 0] }}
        transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}