// The row of dots under a slider (Our Robots, Meet Our Mentors): one per position,
// the current one stretched and blue. Clicking a dot jumps there. Hidden from screen
// readers and the tab order, since the arrow buttons already do the same job.
// Styles: .carouselDots in layout.css
const CarouselDots = ({ count, current, onSelect }) => (
  <div className="carouselDots" aria-hidden="true">
    {Array.from({ length: count }, (_, i) => (
      <button
        key={i}
        type="button"
        tabIndex={-1}
        className={i === current ? "active" : ""}
        onClick={() => onSelect(i)}
      />
    ))}
  </div>
)

export default CarouselDots
