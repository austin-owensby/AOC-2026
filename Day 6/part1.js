const fs = require('node:fs');

const fileData = fs.readFileSync('input.txt', 'utf8');

// Build out map of connections from input file
const connections = new Map();

for (const line of fileData.split("\r\n")) {
    const parts = line.split("-");
    const firstId = parts[0];
    const connectedIds = parts[1].split(",");

    for (const connectedId of connectedIds) {
        if (!connections.has(firstId)) {
            connections.set(firstId, []);
        }

        connections.get(firstId).push(connectedId);

        if (!connections.has(connectedId)) {
            connections.set(connectedId, []);
        }

        connections.get(connectedId).push(firstId);
    }
}

const originalConnections = new Map(connections);
const coordinates = new Map();

// Select an edge and place it as a starting point
const corner1 = connections.keys().next().value;
const corner1Connections = connections.get(corner1);
const corner2 = corner1Connections[0];

coordinates.set(corner1, { x: 0, y: 0 });
coordinates.set(corner2, { x: 1, y: 0 });
connections.set(corner1, connections.get(corner1).filter(c => c != corner2));
connections.set(corner2, connections.get(corner2).filter(c => c != corner1));

// Keep placing connections until we run out
while (connections.size > 0) {
    const corners = getCorners();
    console.log(corners);
    placeSquare(...corners);
}

// Find the center coordinates
const xCenter = (Math.max(...coordinates.values().map(c => c.x)) - Math.min(...coordinates.values().map(c => c.x))) / 2;
const yCenter = (Math.max(...coordinates.values().map(c => c.y)) - Math.min(...coordinates.values().map(c => c.y))) / 2;

// Get the id of the light at the center
for (let key of coordinates.keys()) {
    const coordinate = coordinates.get(key);
    if (coordinate.x == xCenter && coordinate.y == yCenter) {
        console.log(key);
        break;
    }
}

// Get a set of 4 corners that we can connect
function getCorners() {
    // Select a corner that we've already placed
    for (let corner1 of coordinates.keys()) {
        // Check if it still has a connection that needs to be placed
        if (connections.has(corner1)) {
            // Select a corner connected to corner 1
            for (let corner2 of originalConnections.get(corner1)) {
                // Check if that corner is already placed
                if (coordinates.has(corner2)) {
                    // Check if that corner still has a connection that needs to be placed
                    if (connections.has(corner2)) {
                        // Check if remaining connections for corners 1 and 2 connect to each other
                        const corner1Connections = connections.get(corner1);
                        const corner2Connections = connections.get(corner2);

                        for (let corner3 of corner1Connections) {
                            const corner3Connections = connections.get(corner3);
                            for (let corner4 of corner2Connections) {
                                if (corner3Connections.includes(corner4)) {
                                    // We can place corners 3 and 4
                                    // TODO why do I get corner 2 and 3 as duplicates?
                                    // Since corner 2 is listed in the coordinates it shouldn't be a connection for corner1
                                    return [corner1, corner2, corner3, corner4];
                                }
                            }
                        }
                    }
                    // Check if corner 2 is connected to an existing corner 4
                    else {
                        for (let corner4 of originalConnections.get(corner2)) {
                            // We already know corner 4 is placed since corner 2 has no connections
                            if (corner4 != corner1) {
                                // Check if corner 4 has available connections to corner 3
                                if (connections.has(corner4)) {
                                    const corner1Connections = connections.get(corner1);
                                    const corner4Connections = connections.get(corner4);
                                    for (let corner3 of corner1Connections) {
                                        if (corner4Connections.includes(corner3)) {
                                            // We can place corner 3
                                            return [corner1, corner2, corner3, corner4];
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

function placeSquare(corner1, corner2, corner3, corner4) {
    const corner1Coordinates = coordinates.get(corner1);
    const corner2Coordinates = coordinates.get(corner2);

    const corner1Connections = connections.get(corner1);
    const corner2Connections = connections.get(corner2);
    const corner3Connections = connections.get(corner3);

    if (coordinates.has(corner4)) {
        // Place corner 3 and remove connections to 1 and 4
        const corner4Coordinates = coordinates.get(corner4);
        coordinates.set(corner3, { x: corner2Coordinates.x === corner1Coordinates.x ? corner4Coordinates.x : corner1Coordinates.x, y: corner2Coordinates.y === corner1Coordinates.y ? corner4Coordinates.y : corner1Coordinates.y });

        connections.set(corner1, corner1Connections.filter(x => x !== corner3));
        connections.set(corner3, corner3Connections.filter(x => x !== corner1 && x !== corner4));
        connections.set(corner4, connections.get(corner4).filter(x => x !== corner3));

        if (connections.get(corner1).length === 0) {
            connections.delete(corner1);
        }
        if (connections.get(corner3).length === 0) {
            connections.delete(corner3);
        }
        if (connections.get(corner4).length === 0) {
            connections.delete(corner4);
        }
    }
    else {
        // Assign coordinates
        const matchX = corner1Coordinates.x === corner2Coordinates.x;

        if (matchX) {
            if (coordinates.has(c => c.x === corner1Coordinates.x + 1 && c.y === corner1Coordinates.y)) {
                coordinates.set(corner3, { x: corner1Coordinates.x - 1, y: corner1Coordinates.y });
                coordinates.set(corner4, { x: corner2Coordinates.x - 1, y: corner2Coordinates.y });
            }
            else {
                coordinates.set(corner3, { x: corner1Coordinates.x + 1, y: corner1Coordinates.y });
                coordinates.set(corner4, { x: corner2Coordinates.x + 1, y: corner2Coordinates.y });
            }
        }
        else {
            if (coordinates.has(c => c.x === corner1Coordinates.x && c.y === corner1Coordinates.y + 1)) {
                coordinates.set(corner3, { x: corner1Coordinates.x, y: corner1Coordinates.y - 1 });
                coordinates.set(corner4, { x: corner2Coordinates.x, y: corner2Coordinates.y - 1 });
            }
            else {
                coordinates.set(corner3, { x: corner1Coordinates.x, y: corner1Coordinates.y + 1 });
                coordinates.set(corner4, { x: corner2Coordinates.x, y: corner2Coordinates.y + 1 });
            }
        }

        connections.set(corner1, corner1Connections.filter(x => x !== corner2 && x !== corner3));
        connections.set(corner2, corner2Connections.filter(x => x !== corner1 && x !== corner4));
        connections.set(corner3, corner3Connections.filter(x => x !== corner1 && x !== corner4));
        connections.set(corner4, connections.get(corner4).filter(x => x !== corner2 && x !== corner3));

        if (connections.get(corner1).length === 0) {
            connections.delete(corner1);
        }
        if (connections.get(corner2).length === 0) {
            connections.delete(corner2);
        }
        if (connections.get(corner3).length === 0) {
            connections.delete(corner3);
        }
        if (connections.get(corner4).length === 0) {
            connections.delete(corner4);
        }
    }
}