import { Link } from "react-router"

import Header from "../components/Header"
import Footer from "../components/Footer"
import SponsorCarousel from "../components/SponsorCarousel"
import useTeamStats from "../hooks/useTeamStats"

const FIRST_VALUES = [
  { title: "Robotics", text: "Designing and building real competition robots." },
  { title: "STEM", text: "Applying science, technology, engineering, and math." },
  { title: "Teamwork", text: "Learning to solve difficult problems together." },
  { title: "Leadership", text: "Giving students opportunities to lead real projects." },
]

const TEAM_STATS = [
  { value: "2005", label: "Founded", text: "Idaho's original FRC team." },
  { value: "#1566", label: "FRC Team", text: "1,566th team to join FIRST." },
  { value: "2019", label: "Worlds", text: "Competed at the FIRST World Championship." },
  { value: "501(c)(3)", label: "Nonprofit", text: "Rocky Mountain Robotics Coalition." },
]

const SKILLS = [
  "Engineering", "Programming", "Design", "Problem Solving",
  "Business", "Marketing", "Graphic Design","Communication", 
  "Networking", "Teamwork", "Leadership", "Web Development", "CAD", "Electronics",
]

const VIDEOS = [
  { src: "https://www.youtube.com/embed/ed4YCIQfMHc", title: "Inspiring the Next Generation" },
  { src: "https://www.youtube.com/embed/Jd29kzjclV0", title: "About FIRST" },
]

const OUTREACH = [
  { title: "STEM Days", text: "We participate in STEM days at local schools and community events." },
  { title: "Youth Programs", text: "We support STEM activities at the Community Youth in Action Center." },
  { title: "FIRST Outreach", text: "We help FIRST LEGO League teams and support FIRST events in our community." },
  { title: "Women in STEM", text: "We support opportunities that encourage women to participate in STEM." },
]

const ALUMNI_PATH = [
  { title: "Join the Team", text: "Students discover hands-on STEM." },
  { title: "Learn & Build", text: "Students gain real technical experience." },
  { title: "Lead & Compete", text: "Students learn teamwork and leadership." },
  { title: "Take It Further", text: "Those skills continue into college and careers." },
]

const COSTS = [
  { value: "$6,300+", label: "Annual Registration", text: "Minimum FIRST registration costs each season." },
  { value: "$3,000+", label: "Each Extra Regional", text: "Registration fee for each additional regional event we attend." },
  { value: "$5,000", label: "Travel & Housing", text: "Travel and lodging for the team at our competition this season." },
  { value: "~$5,000", label: "Base Robot Parts", text: "The minimum parts needed to compete: motors, controls, and materials." },
  { value: "Extra", label: "Robot Upgrades", text: "Drive systems, cameras, and other upgrades add to the base cost." },
  { value: "$0", label: "Student Cost", text: "Our goal is to keep participation free and accessible to students." },
]

const SUPPORT_USES = [
  { title: "Build", text: "Improve our robots, tools, and technical capabilities." },
  { title: "Compete", text: "Attend competitions and pursue another trip to Worlds." },
  { title: "Teach", text: "Expand STEM outreach and community programming." },
  { title: "Grow", text: "Give students experiences that can shape their futures." },
]

// "01", "02", ...
const number = (index) => String(index + 1).padStart(2, "0")

// Shows a live count, or a dash while it loads
const countText = (count) => (count === null ? "–" : String(count))

function WhyBecomeSponsor() {
  // Student and mentor numbers come live from the database (edit them in the admin panel)
  const { studentCount, mentorCount } = useTeamStats()
  const teamStats = [
    ...TEAM_STATS,
    { value: countText(studentCount), label: studentCount === 1 ? "Student" : "Students" },
    { value: countText(mentorCount), label: mentorCount === 1 ? "Mentor" : "Mentors" },
  ]

  return (
    <main className="page">
      <Header />

      {/* HERO */}
      <section className="pageHero">
        <img src="/teamphotos/thank-you.jpg" alt="Ammoknights robotics team" className="pageHeroImage" />
        <div className="pageHeroShade" />

        <div className="pageHeroContent">
          <span className="eyebrow">Ammoknights FRC Team #1566</span>

          <h1>
            Build the Next
            <span className="accent"> Generation.</span>
          </h1>

          <p className="lead">
            Your support gives Idaho Falls students the opportunity to build,
            compete, lead, and create.
          </p>

          <div className="buttonRow">
            <Link to="/sponsors/become" className="btn">Become a Sponsor →</Link>
          </div>
        </div>
      </section>

      {/* WHAT IS FIRST */}
      <section className="section">
        <div className="container">
          <div className="split">
            <div className="sectionHeading left">
              <span className="eyebrow">01 / The program</span>
              <h2>What is <span className="accent">FIRST?</span></h2>
              <p className="lead">
                FIRST — For Inspiration and Recognition of Science and
                Technology — is a global robotics program that uses competition
                to teach students STEM, teamwork, creativity, leadership, and
                problem solving.
              </p>
              <p>
                Students work together to solve a new robotics challenge every
                year while developing technical and professional skills that
                extend far beyond the competition field.
              </p>
            </div>

            <div className="videoFrame">
              <iframe
                src="https://www.youtube.com/embed/ed4YCIQfMHc"
                title="Ammoknights FIRST Robotics Video"
                allow="encrypted-media; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>

          <div className="grid cols-4">
            {FIRST_VALUES.map((item, index) => (
              <div className="card hover" key={item.title}>
                <span className="eyebrow">{number(index)}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT THE AMMOKNIGHTS */}
      <section className="section alt">
        <div className="container">
          <div className="sectionHeading">
            <span className="eyebrow">02 / The Ammoknights</span>
            <h2>More Than <span className="accent">a Robot.</span></h2>
            <p>
              Since 2005, the Ammoknights have been giving Idaho students the
              opportunity to experience engineering, competition, leadership,
              and community service.
            </p>
          </div>

          <div className="statGrid">
            {teamStats.map((stat) => (
              <div className="statCell" key={stat.label}>
                <strong>{stat.value}</strong>
                <span className="eyebrow">{stat.label}</span>
                {stat.text && <p>{stat.text}</p>}
              </div>
            ))}
          </div>

          <div className="grid cols-3 factList">
            <div>
              <h3>Who We Are</h3>
              <p>
                We are a youth-led, mentor-supported robotics team made up of
                high-school-aged students from around Idaho Falls.
              </p>
            </div>

            <div>
              <h3>Where We Work</h3>
              <p>
                We are based out of the Community Youth in Action Center of
                Idaho Falls.
              </p>
            </div>

            <div>
              <h3>What We Believe</h3>
              <p>
                Students should have access to hands-on STEM opportunities
                regardless of their financial situation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* WHAT WE DO */}
      <section className="section">
        <div className="container">
          <div className="split splitHeading">
            <div className="sectionHeading left">
              <span className="eyebrow">03 / What we do</span>
              <h2>Students <span className="accent">Build.</span></h2>
            </div>

            <p className="lead">
              The robot is only one part of the experience. Students are
              involved in nearly every aspect of running a competitive
              robotics team.
            </p>
          </div>

          <ul className="skillList">
            {SKILLS.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>

          <div className="card featured callout">
            <div>
              <span className="eyebrow">Every season</span>
              <h3>One New Challenge.</h3>
            </div>

            <p>
              We design and build a new robot each year to compete in the
              current FIRST Robotics Competition challenge, with the goal of
              advancing through regional competition toward the World
              Championship.
            </p>
          </div>
        </div>
      </section>

      {/* VIDEOS */}
      <section className="section alt">
        <div className="container">
          <div className="sectionHeading">
            <span className="eyebrow">04 / See it in action</span>
            <h2>This Is <span className="accent">What We Build.</span></h2>
          </div>

          <div className="grid cols-2">
            {VIDEOS.map((video) => (
              <div className="card videoCard" key={video.src}>
                <div className="videoFrame">
                  <iframe
                    src={video.src}
                    title={video.title}
                    allow="encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <span className="eyebrow">FIRST Robotics</span>
                <h3>{video.title}</h3>
              </div>
            ))}
          </div>

          <p className="centerNote">
            Want to see more? Check out our{" "}
            <a className="textLink" href="https://www.youtube.com/@firstteamammoknights7094">
              YouTube channel
            </a>{" "}
            for more videos of our team in action.
          </p>
        </div>
      </section>

      {/* COMMUNITY IMPACT */}
      <section className="section">
        <div className="container">
          <div className="sectionHeading">
            <span className="eyebrow">05 / Community impact</span>
            <h2>We Don't Just <span className="accent">Compete.</span></h2>
            <p>
              We take what we learn on the competition field and bring STEM
              opportunities back into our community.
            </p>
          </div>

          <div className="grid cols-4">
            {OUTREACH.map((item, index) => (
              <div className="card hover" key={item.title}>
                <span className="eyebrow">{number(index)}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ALUMNI */}
      <section className="section blue">
        <div className="container split">
          <div>
            <div className="sectionHeading left">
              <span className="eyebrow">06 / Beyond the competition</span>
              <h2>
                The Impact Doesn't
                <span className="accent"> End at Graduation.</span>
              </h2>
              <p className="lead">
                The robot may only compete for one season, but the skills students
                develop with the Ammoknights can follow them for a lifetime.
              </p>
            </div>

            <div className="prose">
              <p>
                Through hands-on engineering, programming, design, leadership,
                communication, and problem solving, students gain experience that
                extends far beyond the competition field.
              </p>
              <p>
                Many of our alumni go on to pursue engineering, technology, and
                other STEM-related education and careers, carrying the experience
                they gained on the team into college and beyond.
              </p>
            </div>
          </div>

          <ol className="pathList">
            {ALUMNI_PATH.map((step, index) => (
              <li key={step.title}>
                <span className="pathNumber">{number(index)}</span>
                <div>
                  <strong>{step.title}</strong>
                  <span>{step.text}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* SUPPORT */}
      <section className="section">
        <div className="container">
          <div className="sectionHeading">
            <span className="eyebrow">07 / Your support</span>
            <h2>Where Does the Money <span className="accent">Go?</span></h2>
            <p>
              Running a competitive robotics team takes more than a robot.
              Sponsorship helps us keep the program accessible while giving
              students better opportunities to build, compete, and grow.
            </p>
          </div>

          <div className="grid cols-3">
            {COSTS.map((cost) => (
              <div className="card costCard" key={cost.label}>
                <strong>{cost.value}</strong>
                <span className="eyebrow">{cost.label}</span>
                <p>{cost.text}</p>
              </div>
            ))}
          </div>

          <div className="card supportUses">
            <h3>Your Support Helps Us</h3>

            <div className="grid cols-4">
              {SUPPORT_USES.map((use, index) => (
                <div key={use.title}>
                  <span className="eyebrow">{number(index)}</span>
                  <h4>{use.title}</h4>
                  <p>{use.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CURRENT SPONSORS */}
      <section className="section alt sponsorCarousel">
        <div className="sectionHeading">
          <span className="eyebrow">08 / Our supporters</span>
          <h2>Built With <span className="accent">Support.</span></h2>
          <p>
            Our sponsors help make competitive robotics, hands-on STEM education,
            and opportunities for students in our community possible.
          </p>
        </div>

        <SponsorCarousel />

        <p className="centerNote">
          Want to see your organization here?{" "}
          <Link to="/sponsors/become" className="textLink">Become a Sponsor →</Link>
        </p>
      </section>

      <Footer />
    </main>
  )
}

export default WhyBecomeSponsor
