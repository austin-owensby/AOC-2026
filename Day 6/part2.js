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
    placeSquare(...corners);
}

// Transform the coordinates so that light 1 is aligned
const light1Target = { x: 47, y: 30 };
const light1Coordinates = coordinates.get("1");
const transformX = light1Target.x - light1Coordinates.x;
const transformY = light1Target.y - light1Coordinates.y;

// Rotate the coordinates about light 1 so that light 2 is aligned
const light2Coordinates = coordinates.get("2");
// Transform light 2 based on light 1's transformation
light2Coordinates.x += transformX;
light2Coordinates.y += transformY;

// Calculate the current angle from light 1 to light 2
let diffX = light2Coordinates.x - light1Target.x;
let diffY = light2Coordinates.y - light1Target.y;
const initialAngle = Math.atan2(diffY, diffX);

// Calculate the target angle from light 1 to light 2
const light2Target = { x: 29, y: 59 };
const targetAngle = Math.atan2(light2Target.y - light1Target.y, light2Target.x - light1Target.x);

// Calculate the rotation needed to position light 2 correctly
const rotationAngle = targetAngle - initialAngle;

// Reflect the coordinates around the line segment formed by lights 1 and 2 if needed
const light3Coordinates = coordinates.get("3");

// Transform light 3 based on light 1's transformation
light3Coordinates.x += transformX;
light3Coordinates.y += transformY;

// Rotate light 3 based on light 2's rotation
diffX = light3Coordinates.x - light1Target.x;
diffY = light3Coordinates.y - light1Target.y;
light3Coordinates.x = diffX * Math.cos(rotationAngle) - diffY * Math.sin(rotationAngle) + light1Target.x;
light3Coordinates.y = diffX * Math.sin(rotationAngle) + diffY * Math.cos(rotationAngle) + light1Target.y;

// Calculate if a reflection is needed
const light3Target = { x: 56, y: 35 };
const reflect = light3Target.x !== light3Coordinates.x || light3Target.y !== light3Coordinates.y;

// Transform, rotate, and reflect light 2026 in the same way
const light2026Coordinates = coordinates.get("2026");

// Transform light 2026 based on light 1's transformation
light2026Coordinates.x += transformX;
light2026Coordinates.y += transformY;

// Rotate light 2026 based on light 2's rotation
diffX = light2026Coordinates.x - light1Target.x;
diffY = light2026Coordinates.y - light1Target.y;
light2026Coordinates.x = diffX * Math.cos(rotationAngle) - diffY * Math.sin(rotationAngle) + light1Target.x;
light2026Coordinates.y = diffX * Math.sin(rotationAngle) + diffY * Math.cos(rotationAngle) + light1Target.y;

// Reflect light 2026 based on if light 3 needed reflection
if (reflect) {
    const slope = (light1Target.y - light2Target.y) / (light1Target.x - light2Target.x);
    const offset = light1Target.y - slope * light1Target.x;
    const d = ((slope * light2026Coordinates.x) - light2026Coordinates.y + offset) / ((slope * slope) + 1);
    light2026Coordinates.x = light2026Coordinates.x - 2 * slope * d;
    light2026Coordinates.y = light2026Coordinates.y + 2 * d;
}

console.log(`${light2026Coordinates.x},${light2026Coordinates.y}`);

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
        const corner3Coordinates = {
            x: corner2Coordinates.x === corner1Coordinates.x ? corner4Coordinates.x : corner1Coordinates.x,
            y: corner2Coordinates.y === corner1Coordinates.y ? corner4Coordinates.y : corner1Coordinates.y
        };
        coordinates.set(corner3, corner3Coordinates);

        connections.set(corner1, corner1Connections.filter(x => x !== corner3));
        connections.set(corner3, corner3Connections.filter(x => x !== corner1 && x !== corner4));
        connections.set(corner4, connections.get(corner4).filter(x => x !== corner3));

        // If any of corner 3's other connections are already coordinates, remove those connections
        for (let corner3Connection of connections.get(corner3)) {
            if (coordinates.has(corner3Connection)) {
                connections.set(corner3, connections.get(corner3).filter(c => c !== corner3Connection))
                connections.set(corner3Connection, connections.get(corner3Connection).filter(c => c !== corner3))
                if (connections.get(corner3Connection).length === 0) {
                    connections.delete(corner3Connection);
                }
            }
        }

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
        // Place corners 3 and 4
        const matchX = corner1Coordinates.x === corner2Coordinates.x;

        if (matchX) {
            if (coordinates.values().some(c => c.x === corner1Coordinates.x + 1 && c.y === corner1Coordinates.y)) {
                coordinates.set(corner3, { x: corner1Coordinates.x - 1, y: corner1Coordinates.y });
                coordinates.set(corner4, { x: corner2Coordinates.x - 1, y: corner2Coordinates.y });
            }
            else {
                coordinates.set(corner3, { x: corner1Coordinates.x + 1, y: corner1Coordinates.y });
                coordinates.set(corner4, { x: corner2Coordinates.x + 1, y: corner2Coordinates.y });
            }
        }
        else {
            if (coordinates.values().some(c => c.x === corner1Coordinates.x && c.y === corner1Coordinates.y + 1)) {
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

        // If any of corner 3's other connections are already coordinates, remove those connections
        for (let corner3Connection of connections.get(corner3)) {
            if (coordinates.has(corner3Connection)) {
                connections.set(corner3, connections.get(corner3).filter(c => c !== corner3Connection))
                connections.set(corner3Connection, connections.get(corner3Connection).filter(c => c !== corner3))
                if (connections.get(corner3Connection).length === 0) {
                    connections.delete(corner3Connection);
                }
            }
        }

        // If any of corner 4's other connections are already coordinates, remove those connections
        for (let corner4Connection of connections.get(corner4)) {
            if (coordinates.has(corner4Connection)) {
                connections.set(corner4, connections.get(corner4).filter(c => c !== corner4Connection))
                connections.set(corner4Connection, connections.get(corner4Connection).filter(c => c !== corner4))
                if (connections.get(corner4Connection).length === 0) {
                    connections.delete(corner4Connection);
                }
            }
        }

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