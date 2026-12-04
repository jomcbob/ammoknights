// Shared pieces for the Home guide pages, so they all look the same.

const GuidePage = ({ eyebrow, title, intro, children }) => (
  <main className="guidePage">
    <header className="guideHeader">
      {eyebrow && <span className="guideEyebrow">{eyebrow}</span>}
      <h1>{title}</h1>
      {intro && <p>{intro}</p>}
    </header>
    {children}
  </main>
)

const GuideSection = ({ title, children }) => (
  <section className="guideSection">
    {title && <h2>{title}</h2>}
    {children}
  </section>
)

// rows: [{ name, what, why }]
const ToolTable = ({ rows }) => (
  <div className="guideTableWrap">
    <table className="guideTable">
      <thead>
        <tr>
          <th>Tool</th>
          <th>What it does here</th>
          <th>Why we picked it</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.name}>
            <td><strong>{row.name}</strong></td>
            <td>{row.what}</td>
            <td>{row.why}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

// rows: [[cell, cell, ...]]
const SimpleTable = ({ headers, rows }) => (
  <div className="guideTableWrap">
    <table className="guideTable">
      <thead>
        <tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>
        ))}
      </tbody>
    </table>
  </div>
)

// A tip or warning box
const Callout = ({ tone = "info", children }) => (
  <div className={`guideCallout ${tone}`}>{children}</div>
)

export { GuidePage, GuideSection, ToolTable, SimpleTable, Callout }
