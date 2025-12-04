import { useState } from "react";

import { ItemField } from "../ItemField";

import "./style.css";

import type { Vec3 } from "../../types/vec";

interface ContainerSizeSelectorProps {
  size: Vec3;
  setSize: (size: Vec3) => void;
}

export const ContainerSizeSelector = ({
  size,
  setSize,
}: ContainerSizeSelectorProps) => {
  const [selectedField, setSelectedField] = useState<string | null>(null);

  const checkSelection = (field: string) => {
    return selectedField === field;
  };

  const selectField = (field: string) => {
    setSelectedField(field);
  };

  return (
    <div className="container-size-selector-container">
      <h3>Container size</h3>
      <div>
        <ItemField
          inputType="number"
          value={size.x}
          isSelected={checkSelection("x")}
          onClick={() => selectField("x")}
          onExit={(newValue) => {
            setSize({ ...size, x: Number(newValue) });
            setSelectedField(null);
          }}
        />{" "}
        x{" "}
        <ItemField
          inputType="number"
          value={size.y}
          isSelected={checkSelection("y")}
          onClick={() => selectField("y")}
          onExit={(newValue) => {
            setSize({ ...size, y: Number(newValue) });
            setSelectedField(null);
          }}
        />{" "}
        x{" "}
        <ItemField
          inputType="number"
          value={size.z}
          isSelected={checkSelection("z")}
          onClick={() => selectField("z")}
          onExit={(newValue) => {
            setSize({ ...size, z: Number(newValue) });
            setSelectedField(null);
          }}
        />
      </div>
    </div>
  );
};
