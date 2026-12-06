import { useState } from "react"
import { PanelLeftClose } from 'lucide-react'
import { NavLink, useLocation, useNavigate } from "react-router-dom"
import { clearToken } from "../auth/token"

const NestedSidebar = ({ links }) => {
  return (
    <div className="nestedLinks">
      {links.map((link) => (
        <NavLink
          key={link.link}
          to={link.link}
          // Only highlight on the exact page (so "Overview" at /home isn't lit on /home/site-dev)
          end
          className={({ isActive }) =>
            isActive ? "nestedLink active" : "nestedLink"
          }
        >
          {link.name}
        </NavLink>
      ))}
    </div>
  )
}

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  // Open the group for the current page, so you can see where you are
  const [openSection, setOpenSection] = useState(() =>
    pathname === "/" || pathname.startsWith("/home") ? "home" : null
  )

  const logout = () => {
    clearToken()
    navigate("/login", { replace: true })
  }

  const toggleSection = (section) => {
    setOpenSection(openSection === section ? null : section)
  }

  return (
    <aside className={collapsed ? "collapsed" : ""}>
      {/* When the sidebar is hidden, the logo stays in the corner and opens it again */}
      {collapsed ? (
        <button
          className="sidebarLogo openSidebarLogo"
          onClick={() => setCollapsed(false)}
          aria-label="Open sidebar"
          title="Open sidebar"
        >
          <img src="/logo-light.png" alt="" />
        </button>
      ) : (
        <div className="sidebarTop">
          <NavLink to="/home" className="sidebarLogo" aria-label="Ammoknights admin home" title="Home">
            <img src="/logo-light.png" alt="" />
          </NavLink>
          <button
            className="openSidebar"
            onClick={() => setCollapsed(true)}
            aria-label="Hide sidebar"
            title="Hide sidebar"
          >
            <PanelLeftClose size={30} />
          </button>
        </div>
      )}

      <div className="openLinks">
        <button className={openSection === 'home' ? 'active trigger' : 'trigger'} onClick={() => toggleSection("home")}>
          Home <img src={`/arrow-${openSection === 'home' ? 'down' : 'right'}.svg`} alt="" />
        </button>

        {openSection === "home" && (
          <NestedSidebar links={[
            {
              name: 'Overview',
              link: '/home',
            },
            {
              name: 'Site Dev',
              link: '/home/site-dev',
            },
            {
              name: 'Sponsorship',
              link: '/home/sponsorship',
            },
            {
              name: 'Site Usage',
              link: '/home/site-usage',
            },
          ]} />
        )}
      </div>

      <div className="openLinks">
        <button className={openSection === 'edit' ? 'active trigger' : 'trigger'} onClick={() => toggleSection("edit")}>
          Edit Sections <img src={`/arrow-${openSection === 'edit' ? 'down' : 'right'}.svg`} alt="" />
        </button>

        {openSection === "edit" && (
          <NestedSidebar links={[
            {
              name: 'Hero',
              link: '/sections/hero'
            },
            {
              name: 'View Sections',
              link: '/sections/view'
            },
            {
              name: 'Add Section',
              link: '/sections/add'
            },
          ]} />
        )}
      </div>

      <div className="openLinks">
        <button className={openSection === 'sponsor' ? 'active trigger' : 'trigger'} onClick={() => toggleSection("sponsor")}>
          Sponsorship <img src={`/arrow-${openSection === 'sponsor' ? 'down' : 'right'}.svg`} alt="" />
        </button>

        {openSection === "sponsor" && (
          <NestedSidebar links={[
            {
              name: 'View Sponsors',
              link: '/sponsors/view'
            },
            {
              name: 'Add Sponsor',
              link: '/sponsors/add'
            },
            {
              name: 'Create Invoice',
              link: '/sponsors/invoices/new'
            },
            {
              name: 'Invoices',
              link: '/sponsors/invoices'
            },
            {
              name: 'Tiers',
              link: '/sponsors/tiers'
            },
            {
              name: 'Mailing Address',
              link: '/sponsors/mailing-address'
            },
          ]} />
        )}
      </div>

      <div className="openLinks">
        <button className={openSection === 'people' ? 'active trigger' : 'trigger'} onClick={() => toggleSection("people")}>
          People <img src={`/arrow-${openSection === 'people' ? 'down' : 'right'}.svg`} alt="" />
        </button>

        {openSection === "people" && (
          <NestedSidebar links={[
            {
              name: 'View Mentors',
              link: '/mentors/view'
            },
            {
              name: 'Add Mentor',
              link: '/mentors/add'
            },
            {
              name: 'Students',
              link: '/people/students'
            },
          ]} />
        )}
      </div>

      <div className="openLinks">
        <button className={openSection === 'robots' ? 'active trigger' : 'trigger'} onClick={() => toggleSection("robots")}>
          Robots <img src={`/arrow-${openSection === 'robots' ? 'down' : 'right'}.svg`} alt="" />
        </button>

        {openSection === "robots" && (
          <NestedSidebar links={[
            {
              name: 'View Robots',
              link: '/robots/view'
            },
            {
              name: 'Add Robot',
              link: '/robots/add'
            },
          ]} />
        )}
      </div>

      {/* Pinned to the bottom of the sidebar, just above Log Out */}
      <NavLink to="/history" className={({ isActive }) => isActive ? "logoutButton sidebarBottom active" : "logoutButton sidebarBottom"}>
        History
      </NavLink>

      <button className="logoutButton" onClick={logout}>
        Log Out
      </button>
    </aside>
  )
}

export default Sidebar