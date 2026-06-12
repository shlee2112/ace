import { motion } from 'framer-motion'

/** Same curve as the smile mouth, shifted down by 1 unit. */
export function ShadesMouth() {
  return (
    <motion.path
      d="M10 12C11.3333 13.5092 14.8 15.6222 18 12"
      stroke="#6333FF"
      strokeLinecap="round"
      initial={{ y: 3, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    />
  )
}
