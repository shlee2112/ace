import { motion } from 'framer-motion'

export function SmileMouth() {
  return (
    <motion.path
      d="M10 11C11.3333 12.5092 14.8 14.6222 18 11"
      stroke="#6333FF"
      strokeLinecap="round"
      initial={{ y: 3, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    />
  )
}
