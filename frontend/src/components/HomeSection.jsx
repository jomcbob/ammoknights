// One "heading + text + photo" section on the home page.
// imageFirst flips which side the photo is on, so sections can alternate
// (and alternate sections get the darker background).
const HomeSection = ({ section, imageFirst }) => {
  // Paragraphs are separated by a blank line
  const paragraphs = section.content.split(/\n\s*\n/).filter((p) => p.trim())

  const text = (
    <div className="prose">
      {paragraphs.map((paragraph, i) => (
        <p key={i}>{paragraph}</p>
      ))}
    </div>
  )

  const image = section.image && (
    <img className="photo" src={section.image} alt={section.imageAlt} />
  )

  return (
    <section className={`section${imageFirst ? " alt" : ""}`}>
      <div className="container">
        <div className="sectionHeading">
          <h2>{section.title}</h2>
        </div>

        {image ? (
          <div className="split">
            {imageFirst ? <>{image}{text}</> : <>{text}{image}</>}
          </div>
        ) : (
          <div className="container narrow">{text}</div>
        )}
      </div>
    </section>
  )
}

export default HomeSection
