import { useEffect, useState } from "react"
import { motion } from "motion/react"
import useTeamStats from "../hooks/useTeamStats"

const FOUNDED = 2005

const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

// Counts up from `from` (0 by default) to `value` once it's known
const CountUp = ({ value, from = 0, duration = 1400, delay = 0 }) => {
  const [shown, setShown] = useState(from)

  useEffect(() => {
    if (value == null) return
    let frame
    let start = null
    const tick = (now) => {
      start ??= now + delay
      const progress = reducedMotion() ? 1 : Math.min(Math.max((now - start) / duration, 0), 1)
      // Ease out, so it slows down as it reaches the number
      setShown(Math.round(from + (value - from) * (1 - Math.pow(1 - progress, 3))))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, from, duration, delay])

  return value == null ? "–" : shown
}

// The row of team numbers that fades up out of the bottom of the home page hero.
// Students and mentors come live from the admin panel.
const HeroStats = () => {
  const { studentCount, mentorCount } = useTeamStats()

  // Counting starts as each number fades in
  const stats = [
    // Rolls up through the years to 2005
    { value: <CountUp value={FOUNDED} from={1985} delay={1500} />, label: "Building since" },
    { value: <CountUp value={studentCount} delay={1650} />, label: "Students" },
    { value: <CountUp value={mentorCount} delay={1800} />, label: "Mentors" },
    { value: "Oldest", label: "FRC team in Idaho" },
  ]

  return (
    <motion.dl
      className="heroStats"
      initial="hidden"
      animate="shown"
      variants={{ shown: { transition: { delayChildren: 1.4, staggerChildren: 0.15 } } }}
    >
      {stats.map((stat) => (
        <motion.div
          key={stat.label}
          className="heroStat"
          variants={{
            hidden: { opacity: 0, y: 24, filter: "blur(6px)" },
            shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: "easeOut" } },
          }}
        >
          <dt>{stat.label}</dt>
          <dd>{stat.value}</dd>
        </motion.div>
      ))}
    </motion.dl>
  )
}

export default HeroStats
