import java.io.IOException;

void main() throws IOException {
    List<String> forest = Files.readAllLines(Paths.get("input.txt"));

    int answer = 0;

    // Loop over available reference points, ignore the last row and column since there isn't room for a square
    for (int row = 0; row < forest.size() - 1; row++) {
        for (int col = 0; col < forest.get(0).length() - 1; col++) {
            // Visualize the rotated square as having 4 right triangles on each side so that the right angles of the triangle form a square aligned with the grid
            // Iterate of the different possibilities of the 2 side lengths of one of those triangles. This starts at 1 to avoid squares of size 0
            for (int sidesSummed = 1; sidesSummed < forest.size() - Math.max(row, col); sidesSummed++) {
                // Given the sum of the triangle sides, iterate over the possible sizes for side 1
                // This starts at 1 because when one of the sides is 0, it's identical to when the other side is 0
                for (int side1 = 1; side1 <= sidesSummed; side1++) {
                    // Given the sum of the sides and side 1, we can calculate side 2
                    int side2 = sidesSummed - side1;

                    // Check each of the 4 rotated corners
                    if (forest.get(row).charAt(col + side1) == '.') {
                        continue;
                    }

                    if (forest.get(row + side2).charAt(col) == '.') {
                        continue;
                    }

                    if (forest.get(row + side1).charAt(col + side1 + side2) == '.') {
                        continue;
                    }

                    if (forest.get(row + side1 + side2).charAt(col + side2) == '.') {
                        continue;
                    }

                    answer++;
                }
            }
        }
    }

    IO.println(answer);
}

/*
For this example, our reference point is at 0, 0 (Origin is at the top left)

....#..
.......
#......
.......
......#
.......
..#....

We have 4 triangles on the sides of the rotated square that align with the grid
1: (0, 0), (0, 2), (4, 0)
2: (4, 0), (6, 0), (6, 4)
3: (0, 2), (0, 6), (2, 6)
4: (2, 6), (6, 4), (6, 6)

Here each triangle has side lengths of 3 and 4

This means the generic case is a square with points at
(row, col + side1)
(row + side2, col)
(row + side1, col + side1 + side2)
(row + side1 + side2, col + side2)

*/