import { Link } from "react-router"
import Header from "../components/Header"
import { useEffect } from "react"
import Footer from "../components/Footer"

// The team's history, from the old team website's Team History page and FIRST's records.
// Add a new milestone by adding an entry here (newest goes at the bottom).
const AWARDS = [
  { name: "Chairman's Award", detail: "Oregon Regional, 2009" },
  { name: "Regional Winners", detail: "Idaho Regional, 2019" },
  { name: "Entrepreneurship Award", detail: "2007 (twice) and 2010" },
  { name: "Highest Rookie Seed", detail: "Pacific Northwest Regional, 2005" },
]

const HISTORY = [
  {
    year: "2005",
    title: "The Ammoknights Begin",
    text: [
      "Idaho's first team to register with FIRST was started through a joint effort of the GK-12 National Science Foundation program, Idaho State University, INRA, and Hillcrest High School instructors Richard Anderson and Curtis Thomas.",
      "In the rookie season, 21 students from Hillcrest and Bonneville High Schools built a robot for Triple Play and competed at the Pacific Northwest Regional, finishing fifth overall and bringing home the Highest Rookie Seed Award.",
    ],
    awards: ["Highest Rookie Seed Award"],
  },
  {
    year: "2006",
    title: "Growing FIRST in Idaho",
    text: [
      "The team promoted FIRST across Southern Idaho and helped grow the number of Idaho teams from two to eight. With students from Idaho Falls High School joining, the team grew to 25 members.",
      "Working with the other Idaho teams, the Ammoknights raised enough to send all eight teams to the Pacific Northwest Regional, and also competed at the Colorado Regional. The 2006 Aim High robot worked in the lab but had intermittent problems at events, which made for an excellent learning experience.",
      "That summer and fall, the team presented to Idaho National Laboratory and other organizations, which led to a $100,000 grant for all of Idaho's teams, plus $2,000 per team in fall 2007. Idaho grew to nine teams and Utah from two to three.",
    ],
  },
  {
    year: "2007",
    title: "Finals in San Diego",
    text: [
      "The Rack 'N Roll robot made it to the final rounds at the San Diego Regional. At both of its regionals, the team won the Kleiner Perkins Caufield & Byers Entrepreneurship Award for its business plan and vision for expanding FIRST in the Rocky Mountain region.",
      "With growing community support, the local school district passed a bond that doubled the size of the team's facilities that summer.",
    ],
    awards: ["Entrepreneurship Award × 2", "San Diego Regional finals"],
  },
  {
    year: "2008",
    title: "The Rocky Mountain Robotics Coalition",
    text: [
      "The team taught classes at NASA Space Camp, presented at the INL Science Expo, helped run local robotics competitions and marched in the Idaho Falls Fourth of July Parade.",
      "The Ammoknights also established the Rocky Mountain Robotics Coalition, a 501(c)(3) nonprofit that supports robotics teams in Idaho, Montana, Utah and Wyoming.",
    ],
  },
  {
    year: "2009",
    title: "Chairman's Award",
    text: [
      "At the Oregon Regional, the Ammoknights won the Chairman's Award, FIRST's most prestigious award, which took the team to the international championship in Atlanta, Georgia.",
      "That fall, students began building Seasonal Globe Experiment kits as a STEM project for elementary students, and started a humanitarian project to help children in developing countries get an education.",
    ],
    awards: ["Chairman's Award"],
  },
  {
    year: "2010",
    title: "Semifinals and a T-shirt Cannon",
    text: [
      "The robot reached the semifinals on the fourth alliance, finishing seventh overall, and the team won the Entrepreneurship Award again. Year-round outreach grew the team to 30 members.",
      "That summer the team ran its first robot camp and finished a T-shirt cannon robot for school games, assemblies and presentations.",
    ],
    awards: ["Entrepreneurship Award", "Semifinalists"],
  },
  {
    year: "2011–2018",
    title: "A New Robot Every Season",
    text: [
      "The Ammoknights kept competing every year, designing and building a new robot for each season's challenge. In 2017 the team was picked for the Idaho Regional playoffs.",
    ],
    robot: "2017-robot",
    robotLabel: "See the 2017 robot",
  },
  {
    year: "2019",
    title: "Regional Champions",
    text: [
      "The Ammoknights won the Idaho Regional, going 6–1 in the playoffs on Alliance 2, and earned a place at the FIRST Championship in Houston.",
    ],
    awards: ["Idaho Regional Winners", "FIRST Championship"],
    robot: "2019-robot",
  },
  {
    year: "2020",
    title: "Holding On Through the Pandemic",
    text: [
      "When the 2020 competition was cancelled because of the pandemic, the team also had to move out of the Technical Careers High School, and membership dropped from around 20 students to fewer than 10.",
      "The team held on, took part in FIRST in 2021 and returned to competition in 2022, working out of TRHS and members' garages.",
    ],
  },
  {
    year: "2023",
    title: "A New Home",
    text: [
      "The team moved to the Idaho Falls Community Youth in Action center, and membership has been climbing ever since.",
    ],
    robot: "2023-robot",
  },
  {
    year: "Today",
    title: "A Community Team",
    text: [
      "The Ammoknights are a community team, kept going by parents and mentors who volunteer their time, serving high-school students from across the Idaho Falls area.",
    ],
  },
]

export default function About() {

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    })
  }, [])

  return (
    <main className="page">
      <Header />

      {/* HERO */}
      <section className="pageHero center">
        <div className="pageHeroContent">
          <span className="eyebrow">FIRST Robotics Competition Team 1566</span>
          <h1>The AMMOKNIGHTS</h1>
          <p className="lead">
            Idaho's first FRC team.
            Building robots, developing leaders, and spreading STEM since 2005.
          </p>

          <div className="buttonRow">
            <Link className="btn" to="/contact">Join the Team</Link>
            <Link className="btn secondary" to="/sponsors/become">Support Us</Link>
          </div>
        </div>
      </section>


      {/* WHO WE ARE */}
      <section className="section">
        <div className="container">
          <div className="sectionHeading">
            <span className="eyebrow">Who we are</span>
            <h2>Meet the Ammoknights</h2>
          </div>

          <div className="split">
            <div className="prose">
              <p>
                We are the <strong>Ammoknights, FIRST Robotics Competition Team
                  1566</strong>, based in Idaho Falls, Idaho.
              </p>

              <p>
                We started in <strong>2005</strong> as Idaho's original
                high-school-level robotics team competing in FIRST FRC. That
                makes us the <strong>oldest FIRST robotics team in Idaho.</strong>
              </p>

              <p>
                Since our founding, we have competed every year. In 2019, we
                won our regional competition and earned the opportunity to
                compete at the <strong>FIRST World Championship.</strong>
              </p>

              <p>
                Every year our goal is to build a competition robot, compete at
                the highest level we can, and make it back to Worlds. But
                competition is only part of what we do.
              </p>

              <p>
                We are a <strong>youth-led, mentor-supported</strong> team.
                Students do the work, make decisions, build the robot, and lead
                the team while adult mentors provide guidance, experience, and
                support.
              </p>
            </div>

            <div className="aboutImageGrid">
              <img
                src="https://static.wixstatic.com/media/99ff43_f5ac494e4e7d4fc2921d93e59b775690~mv2.png/v1/crop/x_44,y_38,w_1103,h_816/fill/w_377,h_273,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/99ff43_f5ac494e4e7d4fc2921d93e59b775690~mv2.png"
                alt="Ammoknights robotics team"
              />
  
              <img
                src="https://static.wixstatic.com/media/99ff43_16d0c549857144378facfb318eecd952~mv2.jpg/v1/crop/x_0,y_560,w_3000,h_2727/fill/w_318,h_287,al_c,q_80,usm_0.66_1.00_0.01,enc_avif,quality_auto/99ff43_16d0c549857144378facfb318eecd952~mv2.jpg"
                alt="Ammoknights students working on a robot"
              />
  
              <img
                src="https://static.wixstatic.com/media/99ff43_aa47de5ffe7044c69817df46fc922232~mv2.jpg/v1/fill/w_425,h_295,al_c,q_80,usm_0.66_1.00_0.01,enc_avif,quality_auto/99ff43_aa47de5ffe7044c69817df46fc922232~mv2.jpg"
                alt="Ammoknights robotics competition"
              />
  
              <img
                src="https://static.wixstatic.com/media/99ff43_31c2356a942f4518bd18559c9ae76538~mv2.png/v1/crop/x_100,y_607,w_3180,h_2327/fill/w_340,h_244,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/99ff43_31c2356a942f4518bd18559c9ae76538~mv2.png"
                alt="Ammoknights team members"
              />
            </div>
          </div>
        </div>
      </section>


      {/* HISTORY */}
      <section className="section alt">
        <div className="container narrow">
          <div className="sectionHeading">
            <span className="eyebrow">Our history</span>
            <h2>Built Since 2005</h2>
          </div>

          <p className="historyIntro">
            From Idaho's first FIRST team to a community team today, here are some of the
            moments that shaped the Ammoknights.
          </p>

          {/* The team's biggest awards, so they're seen first */}
          <ul className="historyAwards">
            {AWARDS.map((award) => (
              <li key={award.name}>
                <strong>{award.name}</strong>
                <span>{award.detail}</span>
              </li>
            ))}
          </ul>

          <div className="history">
            {HISTORY.map((item) => (
              <div className="historyItem" key={item.year + item.title}>
                <div className="historyYear">{item.year}</div>
                <div>
                  <h3>{item.title}</h3>
                  {item.text.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
                  {item.awards && (
                    <ul className="historyTags">
                      {item.awards.map((award) => <li key={award}>{award}</li>)}
                    </ul>
                  )}
                  {item.robot && (
                    <Link className="textLink" to={`/robots/${item.robot}`}>{item.robotLabel ?? `See the ${item.year} robot`} →</Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* WHAT WE DO */}
      <section className="section">
        <div className="container">
          <div className="sectionHeading">
            <span className="eyebrow">What we do</span>
            <h2>More Than Just a Robot</h2>
          </div>

          <div className="grid cols-2">
            <article className="card hover">
              <span className="eyebrow">01</span>
              <h3>Build &amp; Compete</h3>
              <p>
                Each year we build a new competition robot based on that year's
                FIRST FRC challenge. We take our robot to compete against teams
                from around the United States and other countries.
              </p>
            </article>

            <article className="card hover">
              <span className="eyebrow">02</span>
              <h3>Learn STEM</h3>
              <p>
                Students learn programming, engineering, design, electronics,
                fabrication, business, marketing, graphic design, media,
                networking, and problem solving.
              </p>
            </article>

            <article className="card hover">
              <span className="eyebrow">03</span>
              <h3>Give Back</h3>
              <p>
                We work to spread STEM throughout our community through
                outreach programs, camps, FIRST LEGO League events, and
                educational opportunities for younger students.
              </p>
            </article>

            <article className="card hover">
              <span className="eyebrow">04</span>
              <h3>Empower Students</h3>
              <p>
                Our students get real-world experience solving problems,
                working as a team, managing projects, and taking responsibility
                for their own work.
              </p>
            </article>
          </div>
        </div>
      </section>


      {/* COMMUNITY */}
      <section className="section blue">
        <div className="container">
          <div className="sectionHeading">
            <span className="eyebrow">Community outreach</span>
            <h2>Spreading STEM</h2>
          </div>

          <div className="grid cols-3">
            <div className="card">
              <h3>Women in STEM</h3>
              <p>
                We promote Women in STEM by hosting summer outreach camps for
                community members and Girl Scouts.
              </p>
            </div>

            <div className="card">
              <h3>Elementary STEM</h3>
              <p>
                We support STEM education in elementary schools by helping with
                FIRST LEGO League competitions and hosting outreach camps for
                students in grades 4–8.
              </p>
            </div>

            <div className="card">
              <h3>Community Youth in Action</h3>
              <p>
                We partner with Community Youth in Action to provide STEM
                classes for students in their programs.
              </p>
            </div>
          </div>
        </div>
      </section>


      {/* FIRST */}
      <section className="section alt">
        <div className="container split top">
          <div className="sectionHeading left">
            <span className="eyebrow">What is FIRST?</span>
            <h2>More Than Robotics</h2>
          </div>

          <div className="prose">
            <p>
              We are <strong>FIRST Robotics Team 1566, the Ammoknights.</strong>
            </p>

            <p>
              FIRST is a worldwide robotics program that encourages young
              people to reach their full potential in science, technology,
              engineering, and mathematics through hands-on robotics
              challenges and competitions.
            </p>

            <p>
              FIRST gives students the opportunity to experience engineering
              and teamwork in a real-world environment while building
              confidence, leadership, and problem-solving skills.
            </p>
          </div>
        </div>
      </section>


      {/* TEAM TODAY */}
      <section className="section">
        <div className="container">
          <div className="sectionHeading">
            <span className="eyebrow">Our team today</span>
            <h2>A Community Built Around Students</h2>
          </div>

          <div className="split">
            <div className="prose">
              <p>
                The Ammoknights have grown from a high school team into a
                community team supported by parents, mentors, volunteers, and
                community organizations.
              </p>

              <p>
                We currently partner with <strong>Community Youth in Action</strong>,
                serving high-school-aged students from throughout the Idaho Falls
                area.
              </p>

              <p>
                Many of our former team members have gone on to pursue
                <strong> engineering degrees and careers</strong>, carrying the
                skills and experiences they gained through FIRST with them.
              </p>

              <p>
                We are proud to be a <strong>501(c)(3) nonprofit organization,
                  the Rocky Mountain Robotics Coalition.</strong>
              </p>
            </div>

            <div className="card featured missionCard">
              <span className="eyebrow">Our goal</span>
              <h3>Build. Compete. Inspire.</h3>
              <p>
                Build a great robot. Compete at the highest level.
                Inspire the next generation of STEM leaders.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
