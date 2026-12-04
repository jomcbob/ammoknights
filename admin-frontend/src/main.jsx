import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { createBrowserRouter, RouterProvider } from "react-router-dom"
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
import Login from "./pages/Login"
import RequireAuth from "./components/RequireAuth"
import './css/colors.css'
import './css/globle.css'
import './css/sponsorship.css'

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
      { path: "/sponsors/add", element: <AddSponsor /> },
      { path: "/sponsors/view", element: <ViewSponsors /> },
      { path: "/sponsors/:id", element: <SponsorDetail /> },
      { path: "/sponsors/:id/edit", element: <EditSponsor /> },
      { path: "/sections/hero", element: <EditHero /> },
      { path: "/sections/view", element: <ViewSections /> },
      { path: "/sections/add", element: <AddSection /> },
      { path: "/sections/:id/edit", element: <EditSection /> },
      { path: "/mentors/view", element: <ViewMentors /> },
      { path: "/mentors/add", element: <AddMentor /> },
      { path: "/mentors/:id/edit", element: <EditMentor /> },
    ],
  },
])

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
