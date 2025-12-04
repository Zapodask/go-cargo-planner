import "./style.css";

interface VersionSelectorProps {
  version: number;
  setVersion: (version: number) => void;
}

export const VersionSelector = ({
  version,
  setVersion,
}: VersionSelectorProps) => {
  const selectVersion = (v: number) => {
    if (version === v) return;

    setVersion(v);
  };

  return (
    <div className="version-selector-container">
      <h3>Plan selector</h3>
      <div className="version-selector-container-buttons">
        <button
          onClick={() => selectVersion(1)}
          className={version === 1 ? "selected" : ""}
        >
          1
        </button>
        <button
          onClick={() => selectVersion(2)}
          className={version === 2 ? "selected" : ""}
        >
          2
        </button>
      </div>
    </div>
  );
};
