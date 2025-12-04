import { useEffect, useRef } from "react";

import "./style.css";

export interface FieldProps {
  value: string | number;
  isSelected: boolean;
  onClick: () => void;
  onExit: (newValue: string | number) => void;
  inputType?: "text" | "number";
}

export const ItemField = ({
  value,
  isSelected,
  onClick,
  onExit,
  inputType = "text",
}: FieldProps) => {
  if (!isSelected) {
    return <span onClick={onClick}>{value}</span>;
  }

  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = `field-input-${Math.random().toString(36).substr(2, 9)}`;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const inputElement = document.getElementById(inputId);
      if (inputElement && !inputElement.contains(event.target as Node)) {
        onExit(inputRef.current ? inputRef.current.value : value);
      }
    };

    const inputElement = document.getElementById(inputId);
    if (inputElement) inputElement.focus();

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <input
      ref={inputRef}
      id={inputId}
      type={inputType}
      className="field-input"
      defaultValue={value}
    />
  );
};
