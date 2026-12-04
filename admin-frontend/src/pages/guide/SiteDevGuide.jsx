import { GuidePage, GuideSection, ToolTable, SimpleTable, Callout } from "../../components/Guide"

const FRONTEND_TOOLS = [
  {
    name: "React 19",
    what: "Builds every page out of reusable pieces called components (Header, Footer, SponsorCarousel, ...).",
    why: "The most widely used way to build websites, so it's easy to find tutorials and help. Components mean a change in one place (like the header) updates every page.",
  },
  {
    name: "Vite",
    what: "Runs the site on your computer while you work, and builds the final files that get put online.",
    why: "Very fast: changes show in the browser almost instantly. It needs almost no setup.",
  },
  {
    name: "React Router",
    what: "Handles the different pages (Home, About, Sponsors, Contact, ...) and links between them.",
    why: "Switching pages is instant because the browser doesn't reload the whole site.",
  },
  {
    name: "Plain CSS + variables",
    what: "All styling. Colors and sizes are variables in one file, and shared building blocks (cards, buttons, sections) are reused by every page.",
    why: "No extra styling framework to learn. Changing one variable updates the whole site.",
  },
  {
    name: "motion",
    what: "The scroll animations on the public home page.",
    why: "Smooth animations with very little code.",
  },
  {
    name: "lucide-react",
    what: "Icons, such as the sidebar open/close button.",
    why: "A large free icon set that's easy to use in React.",
  },
  {
    name: "Inter (Google Fonts)",
    what: "The public website's font.",
    why: "A clean, modern font that's easy to read on screens. It's free.",
  },
  {
    name: "ESLint",
    what: "Checks the code for mistakes (run npm run lint).",
    why: "Catches bugs and messy code before they reach the website.",
  },
]

const BACKEND_TOOLS = [
  {
    name: "Node.js + Express 5",
    what: "The backend (also called the API): a small server that the two websites ask for data, like the list of sponsors.",
    why: "It's JavaScript, the same language as the websites, so one person can work on everything. Express is simple and very well documented.",
  },
  {
    name: "PostgreSQL on Neon",
    what: "The database that stores sponsors, donations, notes, mentors, home page sections, the hero video and the student count.",
    why: "PostgreSQL is reliable and free. Neon runs it in the cloud for us (with a free plan), so there's no database server to look after.",
  },
  {
    name: "Prisma 7",
    what: "Talks to the database. The whole database layout is written in one file: backend/prisma/schema.prisma.",
    why: "Makes database code short and safe, and keeps a history of every database change (migrations) so they can be applied the same way everywhere.",
  },
  {
    name: "jsonwebtoken (JWT)",
    what: "Admin login. When you log in with the admin password, you get a pass (token) that lasts 12 hours.",
    why: "Simple and standard. There are no user accounts to manage, just one password.",
  },
  {
    name: "Login rate limit",
    what: "After 10 wrong passwords from one place within 15 minutes, logins from there are blocked for a while.",
    why: "Stops people from guessing the password.",
  },
]

const SERVICES = [
  {
    name: "GitHub",
    what: "Stores all the code and its full history (github.com/jomcbob/ammoknights).",
    why: "Free, and it's what Cloudflare and Railway watch to update the live sites automatically.",
  },
  {
    name: "Cloudflare Pages",
    what: "Hosts the public website (ammoknights.pages.dev) and this admin panel (ammoknights-admin.pages.dev).",
    why: "Free, fast all over the world, and it rebuilds the sites automatically when the main branch on GitHub changes.",
  },
  {
    name: "Railway",
    what: "Runs the backend server online. Before it starts the server, it applies any new database changes (prisma migrate deploy).",
    why: "Easy to run a Node server with almost no setup, and it also updates automatically from GitHub.",
  },
  {
    name: "Cloudinary",
    what: "Stores every uploaded photo, logo and video, and serves them to the website.",
    why: "Free plan, and it delivers images and video quickly. Files don't bloat the code. When you replace or remove a file in this panel, the backend deletes the old one from Cloudinary.",
  },
  {
    name: "Web3Forms",
    what: "Emails the team when someone sends the Contact form or the Become a Sponsor form.",
    why: "Free and needs no server code. Note: it has a spam filter, and filtered messages only show in the Web3Forms dashboard, not the inbox.",
  },
]

const ENV_VARS = [
  ["backend/.env", "DATABASE_URL", "Database address used by the app (Neon, with -pooler in the host name)."],
  ["backend/.env", "DIRECT_DATABASE_URL", "Database address without -pooler. Only used to apply database changes (migrations)."],
  ["backend/.env", "ADMIN_PASSWORD", "The admin panel password. Change it here (and in Railway) to change the password."],
  ["backend/.env", "JWT_SECRET", "A long random string that signs login passes. Changing it logs everyone out."],
  ["backend/.env", "CORS_ORIGINS", "The websites allowed to talk to the backend, separated by commas."],
  ["backend/.env", "CLOUDINARY_CLOUD_NAME / _API_KEY / _API_SECRET", "Let the backend delete old files from Cloudinary. Optional."],
  ["backend/.env", "PORT", "Which port the backend runs on locally."],
  ["frontend/.env", "VITE_BACKEND_URL", "Where the public website finds the backend."],
  ["admin-frontend/.env", "VITE_BACKEND_URL", "Where this panel finds the backend."],
  ["admin-frontend/.env", "VITE_CLOUDINARY_CLOUD_NAME", "Which Cloudinary account uploads go to."],
]

const SiteDevGuide = () => (
  <GuidePage
    eyebrow="Home · Site Dev"
    title="How the websites were built"
    intro="Everything someone needs to understand, run and change the Ammoknights websites, even if the person who built them isn't around."
  >
    <GuideSection title="The big picture">
      <p>There are three parts, each in its own folder of the same code repository:</p>
      <SimpleTable
        headers={["Folder", "What it is", "Where it runs"]}
        rows={[
          [<code>frontend/</code>, "The public team website that everyone sees.", "Cloudflare Pages: ammoknights.pages.dev"],
          [<code>admin-frontend/</code>, "This admin panel (password protected).", "Cloudflare Pages: ammoknights-admin.pages.dev"],
          [<code>backend/</code>, "The server (API) that both websites get their data from. It's the only part that talks to the database.", "Railway"],
        ]}
      />
      <p>How a change flows through the system:</p>
      <ol>
        <li>You change something in this admin panel, e.g. add a sponsor.</li>
        <li>The admin panel sends it to the backend, along with your login pass.</li>
        <li>The backend checks the pass and the data, then saves it in the database.</li>
        <li>Next time someone opens the public website, it asks the backend for the sponsors and shows the new one.</li>
      </ol>
      <p>
        Photos and videos work slightly differently: the admin panel uploads them straight
        to Cloudinary, and only the link to the file is saved in the database.
      </p>
      <Callout>
        Why split it into three parts? The public site and admin panel are just files, so
        they can be hosted for free and load fast. The database password stays on the
        backend, so it's never sent to anyone's browser.
      </Callout>
    </GuideSection>

    <GuideSection title="Websites (public site and admin panel)">
      <p>Both websites use the same tools:</p>
      <ToolTable rows={FRONTEND_TOOLS} />
      <h3>Where things are in the websites</h3>
      <p>Both <code>frontend/</code> and <code>admin-frontend/</code> are laid out the same way inside <code>src/</code>:</p>
      <SimpleTable
        headers={["Folder", "What's in it"]}
        rows={[
          [<code>pages/</code>, "One file per page (e.g. BecomeSponsor.jsx, EditTiers.jsx). The admin Home guides are in pages/guide/."],
          [<code>components/</code>, "Pieces used on several pages (Header, Footer, SponsorCarousel, Sidebar, forms)."],
          [<code>hooks/</code>, "Small helpers that load live data for a page: useTiers (sponsorship tiers) and useTeamStats (student and mentor counts)."],
          [<code>api_calls/</code>, "Every request to the backend, in one place (get.js, patch.js, ...)."],
          [<code>css/</code>, "The styles (see below)."],
          [<code>main.jsx</code>, "The list of pages and their web addresses."],
        ]}
      />
      <p>
        Nothing that changes over time (sponsors, tiers, mentors, sections, the hero video, the
        student count) is written into the website code. It all comes from the database through
        the backend, so it can be edited in this panel.
      </p>
      <h3>Styling the public website</h3>
      <p>
        All colors and sizes are at the top of <code>frontend/src/css/globle.css</code>. Shared building
        blocks (sections, cards, buttons, grids, forms) are in <code>frontend/src/css/layout.css</code>.
        To make a new page, follow <code>frontend/STYLE_GUIDE.md</code>, which has a page template
        and a list of every building block.
      </p>
      <h3>Styling the admin panel</h3>
      <p>
        Admin colors are in <code>admin-frontend/src/css/colors.css</code>. Every other style uses
        those colors, so the whole panel can be re-colored from that one file.
      </p>
    </GuideSection>

    <GuideSection title="Backend and database">
      <ToolTable rows={BACKEND_TOOLS} />
      <h3>Where things are in backend/</h3>
      <SimpleTable
        headers={["Path", "What's in it"]}
        rows={[
          [<code>app.js</code>, "Starts the server. Stops straight away if a required setting is missing."],
          [<code>routes/indexRoute.js</code>, "The list of every web address the backend answers, and which ones need admin login."],
          [<code>controllers/</code>, "What happens for each address (one file per kind of data: sponsors, mentors, sections, ...)."],
          [<code>lib/validate.js</code>, "Checks incoming data (e.g. amounts are whole numbers, links are https)."],
          [<code>lib/tiers.js</code>, "The rules for placing sponsors in tiers (12-month window, only one top-tier sponsor). The tiers themselves are in the database. Both websites use its answer."],
          [<code>lib/cloudinary.js</code>, "Deletes old photos and videos from Cloudinary when they're replaced."],
          [<code>prisma/schema.prisma</code>, "The layout of the database."],
          [<code>prisma/migrations/</code>, "Every database change ever made, in order. Never edit old ones."],
        ]}
      />
      <h3>What's in the database</h3>
      <SimpleTable
        headers={["Table", "Holds"]}
        rows={[
          ["Sponsor", "Name, email, logo and website of each sponsor."],
          ["Donation", "Each gift: amount, cash or service, date and details. One sponsor can have many."],
          ["SponsorNote", "Private notes about a sponsor. Never shown on the public site."],
          ["Mentor", "Name, bio, photo, year they started, and whether they're a current mentor."],
          ["Section", "The photo-and-text blocks on the home page, their order, and whether they're shown."],
          ["Hero", "The video (and optional poster image) at the top of the home page."],
          ["SponsorTier", "The sponsorship levels: name, minimum amount, color, description, benefits, and where their sponsors are shown."],
          ["TeamStats", "The number of students. Only a number is stored, never names, to protect students' privacy."],
        ]}
      />
    </GuideSection>

    <GuideSection title="Online services">
      <ToolTable rows={SERVICES} />
      <Callout tone="warning">
        Ask the team lead for the logins to these accounts. Keep passwords and keys out of
        the code and out of chat messages.
      </Callout>
    </GuideSection>

    <GuideSection title="Settings and secrets (.env files)">
      <p>
        Passwords and addresses live in <code>.env</code> files, which are never saved to GitHub.
        Each folder has a <code>.env.example</code> listing what's needed, without the real values.
        The same values must also be set in Railway (backend) and Cloudflare (websites) for the
        live sites.
      </p>
      <SimpleTable headers={["File", "Setting", "What it's for"]} rows={ENV_VARS} />
    </GuideSection>

    <GuideSection title="Running it on your computer">
      <ol>
        <li>Install <a href="https://nodejs.org" target="_blank" rel="noreferrer">Node.js</a> (the LTS version) and Git.</li>
        <li>Copy the code: <code>git clone https://github.com/jomcbob/ammoknights.git</code></li>
        <li>In each of the three folders, copy <code>.env.example</code> to <code>.env</code> and fill it in.</li>
        <li>In each folder, run <code>npm install</code>.</li>
        <li>Start each one in its own terminal window:</li>
      </ol>
      <pre><code>{`cd backend && npm run dev          # the server
cd frontend && npm run dev         # public site, usually http://localhost:5173
cd admin-frontend && npm run dev   # admin panel, usually http://localhost:5174`}</code></pre>
      <Callout tone="warning">
        Your local backend uses whatever database <code>DATABASE_URL</code> points to. If that's the
        live Neon database, changes you make locally show up on the real website.
      </Callout>
    </GuideSection>

    <GuideSection title="Making changes and putting them online">
      <ol>
        <li>Make a new branch: <code>git checkout -b my-change</code></li>
        <li>Make and test your changes locally. Run <code>npm run lint</code> in the folder you changed.</li>
        <li>Save them: <code>git add -A</code> then <code>git commit -m "what you changed"</code></li>
        <li>Upload: <code>git push -u origin my-change</code></li>
        <li>On GitHub, open a pull request into <code>main</code> and merge it.</li>
        <li>Cloudflare and Railway see the change on <code>main</code> and update the live sites within a few minutes.</li>
      </ol>
      <Callout>
        Use <code>git add -A</code> so new and deleted files are included too. Leaving out a
        file is the most common reason a live build fails.
      </Callout>
    </GuideSection>

    <GuideSection title="Changing the database layout">
      <ol>
        <li>Edit <code>backend/prisma/schema.prisma</code>.</li>
        <li>In <code>backend/</code>, run <code>npx prisma migrate dev --create-only --name short-description</code>. This writes a new folder in <code>prisma/migrations/</code> with the SQL, without running it. Read it to check it does what you expect. You can add SQL to it, e.g. to fill in starting rows.</li>
        <li>Commit the new folder along with your code.</li>
        <li>When it's merged into <code>main</code>, Railway runs <code>prisma migrate deploy</code>, which applies it to the live database before starting the server.</li>
      </ol>
      <p>
        The database keeps a list of the migrations already applied (in a hidden table
        called <code>_prisma_migrations</code>), so each one only ever runs once. If you
        apply a migration yourself first with <code>npx prisma migrate deploy</code> (e.g. to
        test locally), Railway sees it's done and skips it.
      </p>
      <Callout tone="warning">
        Removing or renaming a column deletes that data. Back up the database in the Neon
        dashboard first, and double-check which database your <code>.env</code> points to. If it's
        the live database, don't run plain <code>prisma migrate dev</code> or <code>prisma migrate reset</code>:
        they can offer to wipe the database.
      </Callout>
    </GuideSection>

    <GuideSection title="If something breaks">
      <ul>
        <li><strong>Website shows no sponsors, mentors, sections or sponsorship levels:</strong> the backend is probably down. Check the logs in Railway. A "Missing required environment variables" message means a setting needs adding in Railway.</li>
        <li><strong>"Blocked by CORS policy" in the browser console:</strong> usually the backend crashed (see above), or the website's address is missing from <code>CORS_ORIGINS</code>.</li>
        <li><strong>A live build failed on Cloudflare:</strong> open the build log. It's usually a file that wasn't committed.</li>
        <li><strong>Form emails stopped arriving:</strong> check the Spam tab in the Web3Forms dashboard.</li>
        <li><strong>Can't log in to the admin panel:</strong> check <code>ADMIN_PASSWORD</code> in Railway. After 10 wrong tries, wait 15 minutes.</li>
      </ul>
    </GuideSection>
  </GuidePage>
)

export default SiteDevGuide
