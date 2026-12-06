import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom"
import App from "./pages/App"
import AddSponsor from "./pages/AddSponsor"
import ViewSponsors from "./pages/ViewSponsors"
import EditSponsor from "./pages/EditSponsor"
import SponsorDetail from "./pages/SponsorDetail"
import ViewMentors from "./pages/ViewMentors"
import ViewSections from "./pages/ViewSections"
import EditHero from "./pages/EditHero"
import AddSection from "./pages/AddSection"
import EditSection from "./pages/EditSection"
import AddMentor from "./pages/AddMentor"
import EditMentor from "./pages/EditMentor"
import EditStudents from "./pages/EditStudents"
import EditTiers from "./pages/EditTiers"
import EditMailingAddress from "./pages/EditMailingAddress"
import History from "./pages/History"
import ViewRobots from "./pages/ViewRobots"
import AddRobot from "./pages/AddRobot"
import EditRobot from "./pages/EditRobot"
import RobotDetail from "./pages/RobotDetail"
import Invoices from "./pages/Invoices"
import CreateInvoice from "./pages/CreateInvoice"
import InvoiceDetail from "./pages/InvoiceDetail"
import Login from "./pages/Login"
import HomeOverview from "./pages/guide/HomeOverview"
import SiteDevGuide from "./pages/guide/SiteDevGuide"
import SponsorshipGuide from "./pages/guide/SponsorshipGuide"
import SiteUsageGuide from "./pages/guide/SiteUsageGuide"
import RequireAuth from "./components/RequireAuth"
import './css/colors.css'
import './css/globle.css'
import './css/sponsorship.css'
import './css/guide.css'

const router = createBrowserRouter([
  { path: "/login", element: <Login /> },
  {
    path: "/",
    element: (
      <RequireAuth>
        <App />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="/home" replace /> },
      { path: "/home", element: <HomeOverview /> },
      { path: "/home/site-dev", element: <SiteDevGuide /> },
      { path: "/home/sponsorship", element: <SponsorshipGuide /> },
      { path: "/home/site-usage", element: <SiteUsageGuide /> },
      { path: "/history", element: <History /> },
      { path: "/sponsors/add", element: <AddSponsor /> },
      { path: "/sponsors/view", element: <ViewSponsors /> },
      { path: "/sponsors/tiers", element: <EditTiers /> },
      { path: "/sponsors/mailing-address", element: <EditMailingAddress /> },
      { path: "/sponsors/invoices", element: <Invoices /> },
      { path: "/sponsors/invoices/new", element: <CreateInvoice /> },
      { path: "/sponsors/invoices/:id", element: <InvoiceDetail /> },
      { path: "/sponsors/invoices/:id/edit", element: <CreateInvoice /> },
      { path: "/sponsors/:id", element: <SponsorDetail /> },
      { path: "/sponsors/:id/edit", element: <EditSponsor /> },
      { path: "/sections/hero", element: <EditHero /> },
      { path: "/sections/view", element: <ViewSections /> },
      { path: "/sections/add", element: <AddSection /> },
      { path: "/sections/:id/edit", element: <EditSection /> },
      { path: "/mentors/view", element: <ViewMentors /> },
      { path: "/mentors/add", element: <AddMentor /> },
      { path: "/mentors/:id/edit", element: <EditMentor /> },
      { path: "/people/students", element: <EditStudents /> },
      { path: "/robots/view", element: <ViewRobots /> },
      { path: "/robots/add", element: <AddRobot /> },
      { path: "/robots/:id", element: <RobotDetail /> },
      { path: "/robots/:id/edit", element: <EditRobot /> },
    ],
  },
])

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
