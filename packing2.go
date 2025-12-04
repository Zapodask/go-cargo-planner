package main

import "sort"

func planCargoInternal2(containerSize Vec3, items []Item) Container {
	container := Container{
		Size:  containerSize,
		Items: make([]PlacedItem, 0),
	}

	sortedItems := make([]Item, len(items))
	copy(sortedItems, items)
	sort.Slice(sortedItems, func(i, j int) bool {
		volI := sortedItems[i].Size.X * sortedItems[i].Size.Y * sortedItems[i].Size.Z
		volJ := sortedItems[j].Size.X * sortedItems[j].Size.Y * sortedItems[j].Size.Z
		return volI > volJ
	})

	for _, item := range sortedItems {
		_ = tryPlaceItem2(&container, item)
	}

	return container
}

func tryPlaceItem2(container *Container, item Item) bool {
	candidates := generateCandidates2(container)
	rotations := generateRotations2(item.Size)

	for rotIdx, rotatedSize := range rotations {
		for _, candidate := range candidates {
			placedItem := PlacedItem{
				Item:     item,
				Position: candidate.Position,
				Rotation: rotIdx,
			}
			placedItem.Size = rotatedSize

			if fitsInContainer2(container.Size, placedItem) &&
				!hasCollision2(container.Items, placedItem) &&
				hasSupport2(container.Items, placedItem) {
				container.Items = append(container.Items, placedItem)
				return true
			}
		}
	}

	return false
}

func generateCandidates2(container *Container) []candidate {
	candidates := []candidate{
		{Position: Vec3{X: 0, Y: 0, Z: 0}},
	}

	for _, placed := range container.Items {
		candidates = append(candidates,
			candidate{
				Position: Vec3{X: placed.Position.X + placed.Size.X, Y: placed.Position.Y, Z: placed.Position.Z},
			},
			candidate{
				Position: Vec3{X: placed.Position.X, Y: placed.Position.Y + placed.Size.Y, Z: placed.Position.Z},
			},
			candidate{
				Position: Vec3{X: placed.Position.X, Y: placed.Position.Y, Z: placed.Position.Z + placed.Size.Z},
			},
		)
	}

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

func generateRotations2(size Vec3) []Vec3 {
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

	return unique
}

func fitsInContainer2(containerSize Vec3, item PlacedItem) bool {
	return item.Position.X >= 0 &&
		item.Position.Y >= 0 &&
		item.Position.Z >= 0 &&
		item.Position.X+item.Size.X <= containerSize.X &&
		item.Position.Y+item.Size.Y <= containerSize.Y &&
		item.Position.Z+item.Size.Z <= containerSize.Z
}

func hasCollision2(placedItems []PlacedItem, newItem PlacedItem) bool {
	for _, placed := range placedItems {
		if intersects2(placed, newItem) {
			return true
		}
	}
	return false
}

func intersects2(a, b PlacedItem) bool {
	return overlap1D2(a.Position.X, a.Position.X+a.Size.X, b.Position.X, b.Position.X+b.Size.X) &&
		overlap1D2(a.Position.Y, a.Position.Y+a.Size.Y, b.Position.Y, b.Position.Y+b.Size.Y) &&
		overlap1D2(a.Position.Z, a.Position.Z+a.Size.Z, b.Position.Z, b.Position.Z+b.Size.Z)
}

func overlap1D2(a0, a1, b0, b1 int) bool {
	return a0 < b1 && b0 < a1
}

func hasSupport2(placedItems []PlacedItem, newItem PlacedItem) bool {
	if newItem.Position.Z == 0 {
		return true
	}

	baseArea := newItem.Size.X * newItem.Size.Y
	supportedArea := 0

	for _, placed := range placedItems {
		if placed.Position.Z+placed.Size.Z == newItem.Position.Z {
			overlapX := min(placed.Position.X+placed.Size.X, newItem.Position.X+newItem.Size.X) -
				max(placed.Position.X, newItem.Position.X)
			overlapY := min(placed.Position.Y+placed.Size.Y, newItem.Position.Y+newItem.Size.Y) -
				max(placed.Position.Y, newItem.Position.Y)

			if overlapX > 0 && overlapY > 0 {
				supportedArea += overlapX * overlapY
			}
		}
	}

	supportRatio := float64(supportedArea) / float64(baseArea)
	return supportRatio >= 0.75
}
