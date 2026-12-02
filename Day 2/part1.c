#include <stdio.h>
#include <string.h>

int getWaypointValue(char waypoint) {
    // Map a waypoint to a numerical value based on the index in the string
    static char *string = "roygbv";
    char *e;
    e = strchr(string, waypoint);
    return (int)(e - string);
}

int main() {
    // TODO, dynamically get this
    int instructionLength = 1006;

    // Read file contents into char array
    FILE *fptr;
    fptr = fopen("input.txt", "r");
    char instructions[instructionLength + 1];
    fgets(instructions, instructionLength + 1, fptr);
    fclose(fptr);

    // Start with the first move
    int answer = instructions[0] == 'r' ? 6 : getWaypointValue(instructions[0]);

    for (int i = 1; i < instructionLength; i++) {
        // Calculate the difference in distance
        int distance = getWaypointValue(instructions[i]) - getWaypointValue(instructions[i - 1]);

        // We can't stay still or move backwards, if we did, we're in the next cycle
        if (distance <= 0) {
            distance += 6;
        }

        answer += distance;
    }

    printf("%i", answer);

    return 0;
}