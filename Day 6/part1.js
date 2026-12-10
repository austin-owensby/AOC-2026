import { readFileSync } from 'fs';

const fileData = readFileSync('input-example.txt', 'utf8');

// Build out map of connections from input file
const connections = new Map();

for (const line of fileData.split("\n")) {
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
console.log(connections);

const coordinates = new Map();

// Create an initial box
const corner1 = connections.keys().next().value;
const corner1Connections = connections.get(corner1);
const corner2 = corner1Connections[0];

coordinates.set(corner1, { x: 0, y: 0 });
coordinates.set(corner2, { x: 1, y: 0 });

let corners = [corner1, corner2];
placeSquare(corners[0], corners[1]);

console.log(connections);
console.log(coordinates);

corners = getCorners();
console.log(corners);
placeSquare(corners[0], corners[1]);

console.log(connections);
console.log(coordinates);

corners = getCorners();
placeSquare(corners[0], corners[1]);

console.log(connections);
console.log(coordinates);

// Pick a point we've graphed that still has connections
function getCorners() {
    for (let corner1 of coordinates.keys()) {
        if (connections.has(corner1)) {
            for (let corner2 of coordinates.keys()) {
                if (corner1 !== corner2 && connections.has(corner2)) {
                    return [corner1, corner2];
                }
            }
        }
    }
}

function placeSquare(corner1, corner2) {
    const corner1Coordinates = coordinates.get(corner1);
    const corner1Connections = connections.get(corner1);
    const corner2Coordinates = coordinates.get(corner2);
    const corner2Connections = connections.get(corner2).filter(x => x !== corner1);

    for (let i = 1; i < corner1Connections.length; i++) {
        const corner3 = corner1Connections[i];
        const corner3Connections = connections.get(corner3).filter(x => x !== corner1);

        // Check if corner 3 has a connection to an existing coordinate that isn't corner 1
        let corner4 = coordinates.keys().find(c => corner3Connections.includes(c));

        if (corner4) {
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

        // Check if corner 2 and corner 3 have a connection in common
        const overlap = corner2Connections.filter(x => corner3Connections.includes(x));

        if (overlap > 0) {
            // Place corners 3 and 4, remove connections to each other, 1 and 2
            const corner4 = overlap[0];

            // Assign coordinates
            const matchX = corner1Coordinates.x === corner2Coordinates.x;

            if (matchX) {
                if (coordinates.has(c => c.x === corner1Coordinates.x + 1 && c.y === corner1Coordinates.y)) {
                    coordinates.set(corner3, { x: corner1Coordinates.x - 1, y: corner1Coordinates.y});
                    coordinates.set(corner4, { x: corner2Coordinates.x - 1, y: corner2Coordinates.y});
                }
                else {
                    coordinates.set(corner3, { x: corner1Coordinates.x + 1, y: corner1Coordinates.y});
                    coordinates.set(corner4, { x: corner2Coordinates.x + 1, y: corner2Coordinates.y});
                }
            }
            else {
                if (coordinates.has(c => c.x === corner1Coordinates.x && c.y === corner1Coordinates.y + 1)) {
                    coordinates.set(corner3, { x: corner1Coordinates.x, y: corner1Coordinates.y - 1 });
                    coordinates.set(corner4, { x: corner2Coordinates.x, y: corner2Coordinates.y - 1 });
                }
                else {
                    coordinates.set(corner3, { x: corner1Coordinates.x, y: corner1Coordinates.y + 1});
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
}