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

    // Count the occurrences of each waypoint
    int counts[6] = {0};

    for (int i = 0; i < instructionLength; i++) {
        counts[getWaypointValue(instructions[i])]++;
    }

    int answer = 0;
    char previousWaypoint = 'r';

    if (counts[0] > 0) {
        // If we have red waypoints, take the step first, including the initial step
        answer = counts[0] * 6;
    }

    // Assume the best solution is rrr...vvv...bbb...ggg...yyy...ooo...
    // Move backwards through the other waypoints
    for (int i = 5; i > 0; i--) {
        if (counts[i] > 0) {
            // Handle the transition to the new waypoint section
            char currentWaypoint = "roygbv"[i];
            int distance = getWaypointValue(currentWaypoint) - getWaypointValue(previousWaypoint);

            // We can't stay still or move backwards, if we did, we're in the next cycle
            if (distance <= 0) {
                distance += 6;
            }
            answer += distance;

            previousWaypoint = currentWaypoint;

            // For each letter, jump by 6 for the amount of each letter
            answer += (counts[i] - 1) * 6;
        }
    }

    printf("%i", answer);

    return 0;
}