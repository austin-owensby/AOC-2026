import java.io.IOException;

void main() throws IOException {
    List<String> forest = Files.readAllLines(Paths.get("input.txt"));

    int answer = 0;

    // Loop over available 1st corners, ignore the last row and column since there isn't room for a square
    for (int row1 = 0; row1 < forest.size() - 1; row1++) {
        for (int col1 = 0; col1 < forest.get(0).length() - 1; col1++) {
            // Check if corner 1 is a tree
            if (forest.get(row1).charAt(col1) == '.') {
                continue;
            }

            // Loop over available 2nd corners starting after the first corner's row
            for (int length = 1; length <= forest.size() - Math.max(row1, col1) - 1; length++) {
                // Check if corner 2 is a tree
                if (forest.get(row1 + length).charAt(col1) == '.') {
                    continue;
                }

                // Check if corner 3 is a tree
                if (forest.get(row1).charAt(col1 + length) == '.') {
                    continue;
                }

                // Check if corner 4 is a tree
                if (forest.get(row1 + length).charAt(col1 + length) == '.') {
                    continue;
                }

                // We've found 4 corners of a square
                answer++;
            }
        }
    }

    IO.println(answer);
}