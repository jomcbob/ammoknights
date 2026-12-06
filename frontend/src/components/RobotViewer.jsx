import { useState } from 'react'

// Interactive 3D model of the robot. It starts "locked" so scrolling the page
// doesn't get stuck inside the viewer; click to interact.
// Used on robot pages. src: the robot's embeddable 3D viewer link (e.g. TwinWorks)
function RobotViewer({ src, title = "3D model of the robot" }) {
  const [active, setActive] = useState(false)

  return (
    <div className="robotViewer">
      <iframe
        className="vecariaCadTool"
        src={src}
        style={{ pointerEvents: active ? 'auto' : 'none' }}
        // loading="lazy"
        title={title}
      />

      {!active && (
        <button type="button" className="robotViewerOverlay" onClick={() => setActive(true)}>
          <span>Click to explore the robot in 3D</span>
        </button>
      )}

      {active && (
        <button type="button" className="btn robotViewerExit" onClick={() => setActive(false)}>
          Exit 3D viewer
        </button>
      )}
    </div>
  )
}

export default RobotViewer
