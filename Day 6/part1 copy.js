import { readFileSync } from 'fs';

const fileData = readFileSync('input-example.txt', 'utf8');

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
console.log(connections);

const coordinates = new Map();

// Create an initial box
const corner1 = connections.keys().next().value;
const corner1Connections = connections.get(corner1);

// Get combinations of 2 connections and see if they're also connected
for (let i = 0; i < corner1Connections.length - 1; i++) {
    const corner2 = corner1Connections[i];
    const corner2Connections = connections.get(corner2).filter(x => x !== corner1);
    for (let j = i + 1; j < corner1Connections.length; j++) {
        const corner3 = corner1Connections[j];
        const corner3Connections = connections.get(corner3).filter(x => x !== corner1);

        const overlap = corner2Connections.filter(x => corner3Connections.includes(x));

        if (overlap > 0) {
            const corner4 = overlap[0];

            // Assign coordinates
            coordinates.set(corner1, { x: 0, y: 0 });
            coordinates.set(corner2, { x: 1, y: 0 });
            coordinates.set(corner3, { x: 0, y: 1 });
            coordinates.set(corner4, { x: 1, y: 1 });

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

// Pick a point we've graphed that still has connections
for (let corner1 of coordinates.keys()) {
    if (connections.has(corner1)) {
        const corner2 = connections.get(corner1)[0];
        const corner2Connections = connections.get(corner2);
    }
}

console.log(connections);
console.log(coordinates);