import { useEffect, useState, version } from "react";
import { PlanCargo, PlanCargo2 } from "../wailsjs/go/main/App";
import { CargoViewer, CargoResult } from "./components/CargoViewer";
import { ContainerSizeSelector } from "./components/ContainerSizeSelector";

import { ItemsBar } from "./components/ItemsBar";
import { VersionSelector } from "./components/VersionSelector";

import type { Item } from "./types/item";
import type { Vec3 } from "./types/vec";

function App() {
  const [result, setResult] = useState<CargoResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [containerSize, setContainerSize] = useState<Vec3>({
    x: 600,
    y: 340,
    z: 260,
  });
  const [items, setItems] = useState<Array<Item>>(itemsStart);
  const [planVersion, setPlanVersion] = useState<number>(1);

  const plan = async () => {
    setLoading(true);
    try {
      if (items.length === 0) {
        setResult({
          container: containerSize,
          boxes: [],
        });
        return;
      }

      const planFn = planVersion === 1 ? PlanCargo : PlanCargo2;

      const res = await planFn(containerSize, items as any);
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    plan();
  }, [items, planVersion, containerSize]);

  const addItem = () => {
    setItems((prevItems) => [
      {
        id: crypto.randomUUID(),
        name: "New Item",
        size: { x: 1, y: 1, z: 1 },
      },
      ...prevItems,
    ]);
  };

  const updateItem = (item: Item) => {
    setItems((prevItems) => {
      const index = prevItems.findIndex((i) => i.id === item.id);

      if (index < 0 || index >= prevItems.length) {
        return prevItems;
      }

      const newItems = [...prevItems];

      newItems[index] = item;
      return newItems;
    });
  };

  const deleteItem = (id: string) => {
    setItems((prevItems) => {
      return prevItems.filter((item) => item.id !== id);
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <div style={{ flex: 1 }}>
        <ItemsBar
          items={items}
          addItem={addItem}
          updateItem={updateItem}
          deleteItem={deleteItem}
        />
        <CargoViewer data={result} />
        <VersionSelector version={planVersion} setVersion={setPlanVersion} />
        <ContainerSizeSelector
          size={containerSize}
          setSize={setContainerSize}
        />
      </div>
    </div>
  );
}

export default App;

const itemsStart = [
  { id: "1", name: "box 1", size: { x: 170, y: 100, z: 140 } },
  { id: "2", name: "box 2", size: { x: 10, y: 160, z: 10 } },
  { id: "3", name: "box 3", size: { x: 160, y: 160, z: 100 } },
  { id: "4", name: "box 4", size: { x: 20, y: 20, z: 130 } },
  { id: "5", name: "box 5", size: { x: 60, y: 120, z: 160 } },
  { id: "6", name: "box 6", size: { x: 70, y: 50, z: 50 } },
  { id: "7", name: "box 7", size: { x: 80, y: 200, z: 190 } },
  { id: "8", name: "box 8", size: { x: 190, y: 90, z: 90 } },
  { id: "9", name: "box 9", size: { x: 180, y: 30, z: 70 } },
  { id: "10", name: "box 10", size: { x: 200, y: 150, z: 180 } },
  { id: "11", name: "box 11", size: { x: 170, y: 100, z: 140 } },
  { id: "12", name: "box 12", size: { x: 10, y: 160, z: 10 } },
  { id: "13", name: "box 13", size: { x: 160, y: 160, z: 100 } },
  { id: "14", name: "box 14", size: { x: 20, y: 20, z: 130 } },
  { id: "15", name: "box 15", size: { x: 60, y: 120, z: 160 } },
  { id: "16", name: "box 16", size: { x: 70, y: 50, z: 50 } },
  { id: "17", name: "box 17", size: { x: 80, y: 200, z: 190 } },
  { id: "18", name: "box 18", size: { x: 190, y: 90, z: 90 } },
  { id: "19", name: "box 19", size: { x: 180, y: 30, z: 70 } },
  { id: "20", name: "box 20", size: { x: 200, y: 150, z: 180 } },
];
