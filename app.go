package main

type Vec3 struct {
	X int `json:"x"`
	Y int `json:"y"`
	Z int `json:"z"`
}

type Item struct {
	Name string `json:"name"`
	Size Vec3   `json:"size"`
}

type PlacedItem struct {
	Item
	Position Vec3 `json:"position"`
	Rotation int  `json:"rotation"`
}

type Container struct {
	Size  Vec3         `json:"size"`
	Items []PlacedItem `json:"items"`
}

type CargoResult struct {
	ContainerSize Vec3          `json:"container"`
	Boxes         []CargoBoxDTO `json:"boxes"`
}

type CargoBoxDTO struct {
	Name string `json:"name"`
	X    int    `json:"x"`
	Y    int    `json:"y"`
	Z    int    `json:"z"`
	W    int    `json:"w"`
	D    int    `json:"d"`
	H    int    `json:"h"`
}

type App struct{}

func NewApp() *App {
	return &App{}
}

func (a *App) PlanCargo(containerSize Vec3, items []Item) CargoResult {
	container := planCargoInternal(containerSize, items)

	var boxes []CargoBoxDTO
	for _, it := range container.Items {
		boxes = append(boxes, CargoBoxDTO{
			Name: it.Name,
			X:    it.Position.X,
			Y:    it.Position.Y,
			Z:    it.Position.Z,
			W:    it.Size.X,
			D:    it.Size.Y,
			H:    it.Size.Z,
		})
	}

	return CargoResult{
		ContainerSize: container.Size,
		Boxes:         boxes,
	}
}

func (a *App) PlanCargo2(containerSize Vec3, items []Item) CargoResult {
	container := planCargoInternal2(containerSize, items)

	var boxes []CargoBoxDTO
	for _, it := range container.Items {
		boxes = append(boxes, CargoBoxDTO{
			Name: it.Name,
			X:    it.Position.X,
			Y:    it.Position.Y,
			Z:    it.Position.Z,
			W:    it.Size.X,
			D:    it.Size.Y,
			H:    it.Size.Z,
		})
	}

	return CargoResult{
		ContainerSize: container.Size,
		Boxes:         boxes,
	}
}
