package main

import "sort"

func planCargoInternal(containerSize Vec3, items []Item) Container {
	container := Container{
		Size:  containerSize,
		Items: make([]PlacedItem, 0),
	}

	sortedItems := make([]Item, len(items))
	copy(sortedItems, items)

	// Ordenar por múltiplos critérios
	sort.Slice(sortedItems, func(i, j int) bool {
		itemI, itemJ := sortedItems[i], sortedItems[j]

		// 1. Priorizar itens mais altos (base estável)
		maxHeightI := max(itemI.Size.X, max(itemI.Size.Y, itemI.Size.Z))
		maxHeightJ := max(itemJ.Size.X, max(itemJ.Size.Y, itemJ.Size.Z))
		if maxHeightI != maxHeightJ {
			return maxHeightI > maxHeightJ
		}

		// 2. Depois por volume
		volI := itemI.Size.X * itemI.Size.Y * itemI.Size.Z
		volJ := itemJ.Size.X * itemJ.Size.Y * itemJ.Size.Z
		return volI > volJ
	})

	for _, item := range sortedItems {
		_ = tryPlaceItem(&container, item)
	}

	return container
}

func tryPlaceItem(container *Container, item Item) bool {
	candidates := generateCandidates(container)
	rotations := generateRotations(item.Size)

	for rotIdx, rotatedSize := range rotations {
		for _, candidate := range candidates {
			placedItem := PlacedItem{
				Item:     item,
				Position: candidate.Position,
				Rotation: rotIdx,
			}
			placedItem.Size = rotatedSize

			if fitsInContainer(container.Size, placedItem) &&
				!hasCollision(container.Items, placedItem) &&
				hasSupport(container.Items, placedItem) {
				container.Items = append(container.Items, placedItem)
				return true
			}
		}
	}

	return false
}

type candidate struct {
	Position Vec3
}

func generateCandidates(container *Container) []candidate {
	seen := make(map[Vec3]bool)
	candidates := []candidate{}

	// Sempre incluir origem
	origin := Vec3{X: 0, Y: 0, Z: 0}
	candidates = append(candidates, candidate{Position: origin})
	seen[origin] = true

	for _, placed := range container.Items {
		positions := []Vec3{
			{X: placed.Position.X + placed.Size.X, Y: placed.Position.Y, Z: placed.Position.Z},
			{X: placed.Position.X, Y: placed.Position.Y + placed.Size.Y, Z: placed.Position.Z},
			{X: placed.Position.X, Y: placed.Position.Y, Z: placed.Position.Z + placed.Size.Z},
		}

		for _, pos := range positions {
			if !seen[pos] {
				seen[pos] = true
				candidates = append(candidates, candidate{Position: pos})
			}
		}
	}

	// Ordenar: Z primeiro (altura), depois Y, depois X
	sort.Slice(candidates, func(i, j int) bool {
		if candidates[i].Position.Z != candidates[j].Position.Z {
			return candidates[i].Position.Z < candidates[j].Position.Z
		}
		if candidates[i].Position.Y != candidates[j].Position.Y {
			return candidates[i].Position.Y < candidates[j].Position.Y
		}
		return candidates[i].Position.X < candidates[j].Position.X
	})

	return candidates
}

func generateRotations(size Vec3) []Vec3 {
	rotations := []Vec3{
		{X: size.X, Y: size.Y, Z: size.Z},
		{X: size.X, Y: size.Z, Z: size.Y},
		{X: size.Y, Y: size.X, Z: size.Z},
		{X: size.Y, Y: size.Z, Z: size.X},
		{X: size.Z, Y: size.X, Z: size.Y},
		{X: size.Z, Y: size.Y, Z: size.X},
	}

	unique := make([]Vec3, 0)
	seen := make(map[Vec3]bool)

	for _, rot := range rotations {
		if !seen[rot] {
			seen[rot] = true
			unique = append(unique, rot)
		}
	}

	// Ordenar rotações: preferir maior área de base (X*Y) e menor altura (Z)
	sort.Slice(unique, func(i, j int) bool {
		areaI := unique[i].X * unique[i].Y
		areaJ := unique[j].X * unique[j].Y
		if areaI != areaJ {
			return areaI > areaJ // Maior área de base primeiro
		}
		return unique[i].Z < unique[j].Z // Menor altura primeiro
	})

	return unique
}

func fitsInContainer(containerSize Vec3, item PlacedItem) bool {
	return item.Position.X >= 0 &&
		item.Position.Y >= 0 &&
		item.Position.Z >= 0 &&
		item.Position.X+item.Size.X <= containerSize.X &&
		item.Position.Y+item.Size.Y <= containerSize.Y &&
		item.Position.Z+item.Size.Z <= containerSize.Z
}

func hasCollision(placedItems []PlacedItem, newItem PlacedItem) bool {
	for _, placed := range placedItems {
		if intersects(placed, newItem) {
			return true
		}
	}
	return false
}

func intersects(a, b PlacedItem) bool {
	return overlap1D(a.Position.X, a.Position.X+a.Size.X, b.Position.X, b.Position.X+b.Size.X) &&
		overlap1D(a.Position.Y, a.Position.Y+a.Size.Y, b.Position.Y, b.Position.Y+b.Size.Y) &&
		overlap1D(a.Position.Z, a.Position.Z+a.Size.Z, b.Position.Z, b.Position.Z+b.Size.Z)
}

func overlap1D(a0, a1, b0, b1 int) bool {
	return a0 < b1 && b0 < a1
}

func hasSupport(placedItems []PlacedItem, newItem PlacedItem) bool {
	if newItem.Position.Z == 0 {
		return true
	}

	baseArea := newItem.Size.X * newItem.Size.Y
	supportedArea := 0

	// Apenas verificar itens que estão na altura correta
	targetZ := newItem.Position.Z

	for _, placed := range placedItems {
		// Otimização: pular itens que não estão na altura certa
		if placed.Position.Z+placed.Size.Z != targetZ {
			continue
		}

		overlapX := min(placed.Position.X+placed.Size.X, newItem.Position.X+newItem.Size.X) -
			max(placed.Position.X, newItem.Position.X)
		overlapY := min(placed.Position.Y+placed.Size.Y, newItem.Position.Y+newItem.Size.Y) -
			max(placed.Position.Y, newItem.Position.Y)

		if overlapX > 0 && overlapY > 0 {
			supportedArea += overlapX * overlapY

			// Otimização: se já temos suporte suficiente, retornar cedo
			if float64(supportedArea)/float64(baseArea) >= 0.75 {
				return true
			}
		}
	}

	return float64(supportedArea)/float64(baseArea) >= 0.75
}
