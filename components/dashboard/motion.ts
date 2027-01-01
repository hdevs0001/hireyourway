/** Fade in with an optional small rise. MotionConfig drops the rise when the
 * visitor prefers reduced motion. */
export const enter = (delay = 0, y = 8) => ({
  initial: { opacity: 0, y },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.22, delay, ease: 'easeOut' as const },
})

/** Hover lift and press feedback for buttons. */
export const PRESSABLE =
  'cursor-pointer duration-200 motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[0.97]'
