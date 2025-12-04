import { useState } from "react";
import { FaAngleDown, FaAngleUp, FaPlus, FaTrash } from "react-icons/fa";

import { ItemField } from "../ItemField";

import "./style.css";

import type { Item } from "../../types/item";

export interface ItemsBarProps {
  items: Item[];
  addItem: () => void;
  updateItem: (item: Item) => void;
  deleteItem: (id: string) => void;
}

export const ItemsBar: React.FC<ItemsBarProps> = ({
  items,
  addItem,
  updateItem,
  deleteItem,
}) => {
  const [showItems, setShowItems] = useState(true);
  const [selectedField, setSelectedField] = useState<string | null>(null);

  const checkSelection = (id: string, field: string) => {
    return selectedField === `${id}-${field}`;
  };

  const selectField = (id: string, field: string) => {
    setSelectedField(`${id}-${field}`);
  };

  return (
    <div className="items-bar-container">
      <div className="items-bar-header">
        <p>Items</p>
        <div className="items-bar-header-buttons">
          <button onClick={() => addItem()}>
            <FaPlus size={20} />
          </button>
          <button onClick={() => setShowItems(!showItems)}>
            {showItems ? <FaAngleUp size={25} /> : <FaAngleDown size={25} />}
          </button>
        </div>
      </div>
      <div className={`items-bar-items ${showItems ? "" : "hidden"}`}>
        {items.map((item) => (
          <div key={item.id} className="items-bar-card">
            <div className="items-bar-card-top">
              <ItemField
                value={item.name}
                isSelected={checkSelection(item.id, "name")}
                onClick={() => selectField(item.id, "name")}
                onExit={(newValue) => {
                  updateItem({ ...item, name: String(newValue) });
                  setSelectedField(null);
                }}
              />
              <button onClick={() => deleteItem(item.id)}>
                <FaTrash />
              </button>
            </div>
            <div className="items-bar-card-bottom">
              <ItemField
                inputType="number"
                value={item.size.x}
                isSelected={checkSelection(item.id, "x")}
                onClick={() => selectField(item.id, "x")}
                onExit={(newValue) => {
                  updateItem({
                    ...item,
                    size: { ...item.size, x: Number(newValue) },
                  });
                  setSelectedField(null);
                }}
              />{" "}
              x{" "}
              <ItemField
                inputType="number"
                value={item.size.y}
                isSelected={checkSelection(item.id, "y")}
                onClick={() => selectField(item.id, "y")}
                onExit={(newValue) => {
                  updateItem({
                    ...item,
                    size: { ...item.size, y: Number(newValue) },
                  });
                  setSelectedField(null);
                }}
              />{" "}
              x{" "}
              <ItemField
                inputType="number"
                value={item.size.z}
                isSelected={checkSelection(item.id, "z")}
                onClick={() => selectField(item.id, "z")}
                onExit={(newValue) => {
                  updateItem({
                    ...item,
                    size: { ...item.size, z: Number(newValue) },
                  });
                  setSelectedField(null);
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
