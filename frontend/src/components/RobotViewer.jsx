import { useState } from 'react'

// Interactive 3D model of the robot. It starts "locked" so scrolling the page
// doesn't get stuck inside the viewer; click to interact.
function RobotViewer() {
  const [active, setActive] = useState(false)

  return (
    <div className="robotViewer">
      <iframe
        className="vecariaCadTool"
        src="https://app.twinworks.com/viewer?productId=1950&procedureId=3520&publish=public"
        style={{ pointerEvents: active ? 'auto' : 'none' }}
        // loading="lazy"
        title="3D model of the Ammoknights robot"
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
