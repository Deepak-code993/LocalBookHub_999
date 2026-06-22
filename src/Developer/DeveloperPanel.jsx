import "./DeveloperPanel.css";

function DeveloperPanel() {
  return (
    <main className="developer-panel">
      <div className="developer-panel__card">
        <p className="developer-panel__eyebrow">Developer</p>
        <h1>Developer Panel</h1>
        <p>
          This page is available again so the router can resolve
          <code>/developer</code> without crashing.
        </p>
      </div>
    </main>
  );
}

export default DeveloperPanel;
