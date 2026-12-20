package main

import (
	"bufio"
	"fmt"
	"os"
	"strings"
)

type Point struct {
	x        int
	y        int
	distance int
}

func main() {
	regions := getRegionsFromFile("../input.txt")

	answer := 1

	for _, region := range regions {
		answer *= getRegionInstructionCount(region)
	}

	fmt.Println(answer)
}

func getRegionsFromFile(filePath string) [][][]string {
	// Read the file contents
	file, error := os.Open(filePath)
	if error != nil {
		panic(error)
	}

	defer file.Close()

	scanner := bufio.NewScanner(file)

	regions := [][][]string{}
	region := [][]string{}

	for scanner.Scan() {
		line := strings.Split(scanner.Text(), "")
		if len(line) == 0 {
			regions = append(regions, region)
			region = [][]string{}
		} else {
			region = append(region, line)
		}
	}

	if error := scanner.Err(); error != nil {
		panic(error)
	}

	return regions
}

func getRegionInstructionCount(region [][]string) int {
	instructionCount := 0

	for y := range region {
		row := region[y]
		for x := range row {
			// Do a search for each starting point
			if region[y][x] == "@" {
				instructionCount += getRobotInstructionCount(region, Point{x, y, 0})
			}
		}
	}

	return instructionCount
}

func getRobotInstructionCount(region [][]string, start Point) int {
	// BFS for the shortest path to the goal
	queue := []Point{start}
	visitedPoints := []Point{start}

	// Keep looping as long as we have a queue of points
	//   but ideally we should find a shelter before then
	for len(queue) > 0 {
		// Remove next item from the queue and mark it as visited
		point := queue[0]
		queue = queue[1:]
		visitedPoints = append(visitedPoints, point)

		// Check if we can even move in the various directions
		moveUp := region[point.y-1][point.x] != "#"
		moveDown := region[point.y+1][point.x] != "#"
		moveLeft := region[point.y][point.x-1] != "#"
		moveRight := region[point.y][point.x+1] != "#"

		// Check each neighbor and append them to the queue if they're not visited
		for _, visitedPoint := range visitedPoints {
			if visitedPoint.x == point.x {
				if visitedPoint.y == point.y-1 {
					moveUp = false
				}

				if visitedPoint.y == point.y+1 {
					moveDown = false
				}
			}

			if visitedPoint.y == point.y {
				if visitedPoint.x == point.x-1 {
					moveLeft = false
				}

				if visitedPoint.x == point.x+1 {
					moveRight = false
				}
			}

			// If we can't move anywhere, stop checking
			if !(moveUp || moveDown || moveLeft || moveRight) {
				break
			}
		}

		// Check if our movement gets us to a shelter and return the answer
		// If not, add to our queue of points to search
		if moveUp {
			if region[point.y-1][point.x] == "S" {
				return point.distance + 1
			}

			queue = append(queue, Point{point.x, point.y - 1, point.distance + 1})
		}

		if moveDown {
			if region[point.y+1][point.x] == "S" {
				return point.distance + 1
			}

			queue = append(queue, Point{point.x, point.y + 1, point.distance + 1})
		}

		if moveLeft {
			if region[point.y][point.x-1] == "S" {
				return point.distance + 1
			}

			queue = append(queue, Point{point.x - 1, point.y, point.distance + 1})
		}

		if moveRight {
			if region[point.y][point.x+1] == "S" {
				return point.distance + 1
			}

			queue = append(queue, Point{point.x + 1, point.y, point.distance + 1})
		}
	}

	panic("Could not find a shelter!")
}
