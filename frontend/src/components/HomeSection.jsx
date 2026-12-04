// One "heading + text + photo" section on the home page.
// imageFirst flips which side the photo is on, so sections can alternate.
const HomeSection = ({ section, imageFirst }) => {
  // Paragraphs are separated by a blank line
  const paragraphs = section.content.split(/\n\s*\n/).filter((p) => p.trim())

  const text = (
    <div>
      {paragraphs.map((paragraph, i) => (
        <p key={i}>{paragraph}</p>
      ))}
    </div>
  )

  const image = section.image && (
    <img src={section.image} alt={section.imageAlt} />
  )

  return (
    <section className="sectionLight introduction">
      <h2 className="header">{section.title}</h2>

      <div className="content">
        {imageFirst ? <>{image}{text}</> : <>{text}{image}</>}
      </div>
    </section>
  )
}

export default HomeSection
