import { motion } from 'framer-motion'

/** Drawn between the two lenses after they land — pathLength 0 → 1. */
export function ShadesBridge() {
  return (
    <motion.path
      d="M11.5 6.4987C12.5 6.00095 15.5 5.99991 16.5 6.49873"
      stroke="#6333FF"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.3, delay: 0.2 }}
    />
  )
}
