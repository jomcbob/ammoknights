import { Link, NavLink, useLocation } from "react-router"
import { useEffect, useRef, useState } from "react"
import { ChevronDown, Menu, X } from "lucide-react"
import Dropdown from "./Dropdown"

const SPONSOR_LINKS = [
  { to: "/sponsors/view", label: "View Sponsors" },
  { to: "/sponsors/become", label: "Become a Sponsor" },
  { to: "/sponsors/why-become", label: "Our Impact" },
]

// The same floating header on every page.
// It slides away while you scroll down and comes back when you scroll up.
// On small screens the links fold into a menu button.
export default function Header() {
  const [hidden, setHidden] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const lastScrollY = useRef(0)
  const { pathname } = useLocation()
  const onSponsorPage = pathname.startsWith("/sponsors")

  useEffect(() => {
    lastScrollY.current = window.scrollY

    const handleScroll = () => {
      const currentScrollY = window.scrollY
      const difference = currentScrollY - lastScrollY.current

      if (currentScrollY <= 80) {
        setHidden(false)
        lastScrollY.current = currentScrollY
      } else if (difference > 40) {
        setHidden(true)
        setMenuOpen(false)
        lastScrollY.current = currentScrollY
      } else if (difference < -40) {
        setHidden(false)
        lastScrollY.current = currentScrollY
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const navClass = ({ isActive }) => `navLink${isActive ? " active" : ""}`

  // Bring the header back. Counting from here means it only hides again
  // once the visitor scrolls down a bit more.
  const showHeader = () => {
    lastScrollY.current = window.scrollY
    setHidden(false)
  }

  return (
    <>
      <button
        type="button"
        className={`showHeaderButton${hidden ? " visible" : ""}`}
        onClick={showHeader}
        aria-label="Show menu"
        title="Show menu"
        tabIndex={hidden ? 0 : -1}
      >
        <ChevronDown size={20} />
      </button>

      <header className={`siteHeader${hidden ? " hidden" : ""}${menuOpen ? " menuOpen" : ""}`}>
        <Link to="/" className="logo" aria-label="Ammoknights home">
          <img src="/logo-light.png" alt="" />
        </Link>

        <button
          type="button"
          className="menuButton"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <nav className="nav">
          <NavLink className={navClass} to="/about">About</NavLink>
          <Link
            className={`navLink${pathname.startsWith("/robots") ? " active" : ""}`}
            to="/#robots"
            onClick={(event) => {
              // Already on the home page: just scroll down to the robots
              const section = pathname === "/" && document.getElementById("robots")
              if (section) {
                event.preventDefault()
                section.scrollIntoView({ behavior: "smooth" })
                setMenuOpen(false)
              }
            }}
          >
            Robots
          </Link>

          {/* Desktop: dropdown. Mobile menu: the sponsor links are listed directly. */}
          <div className="navDropdown">
            <Dropdown
              pageSide="center"
              options={SPONSOR_LINKS.map((link) => (
                <Link key={link.to} className="defaultLink" to={link.to}>{link.label}</Link>
              ))}
            >
              <span className={`navLink${onSponsorPage ? " active" : ""}`}>Sponsors ▾</span>
            </Dropdown>
          </div>
          {SPONSOR_LINKS.map((link) => (
            <NavLink key={link.to} className={(state) => `${navClass(state)} mobileOnly`} to={link.to}>
              {link.label}
            </NavLink>
          ))}

          <NavLink className={navClass} to="/contact">Contact</NavLink>
          <Link className="btn navCta" to="/sponsors/become">Support Us</Link>
        </nav>
      </header>
    </>
  )
}
