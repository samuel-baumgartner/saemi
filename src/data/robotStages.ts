// Copy and callouts for the robot build that runs beside the homepage text.
// `at` is the position in the sequence (0–1) shown when that section is centred.
// Callout keys refer to CAD parts tracked in robot-build.json; `from`/`to` are frames.
export const robotStages = [
  { id: 'complete', at: 0, title: 'Spherical robot, version 2', text: 'A Ø 220 mm clear ball that rolls, leans and reaches out with two arms.' },
  { id: 'open', at: 0.205, title: 'Opened along the axle', text: 'Every part of the current CAD model, pulled apart in the order it is built.' },
  { id: 'steering', at: 0.39, title: 'Steering', text: 'A motor climbs a U-shaped track and carries a ballast of coins with it. The ball leans, and turns.' },
  { id: 'drive', at: 0.61, title: 'Drive and electronics', text: 'One motor rolls the shell through an internal ring gear. Six more work the arms from inside the ball.' },
  { id: 'shell', at: 0.8, title: 'Shell', text: 'Two clear halves close around the mechanism.' },
  { id: 'arms', at: 1, title: 'Arms', text: 'Shafts run out through the axle, so the arm motors stay inside the ball.' },
] as const;

export interface Callout { part: string; label: string; from: number; to: number; dx: number; dy: number; minor?: boolean }

export const callouts: Callout[] = [
  { part: 'shell', label: 'Clear shell', from: 42, to: 67, dx: 2, dy: -17 },
  { part: 'motors', label: 'Arm motors', from: 42, to: 67, dx: -3, dy: 24, minor: true },
  { part: 'arm', label: 'Two-joint arm', from: 42, to: 67, dx: -8, dy: 15 },
  { part: 'gearL', label: 'Arm gearing', from: 42, to: 67, dx: -5, dy: -20, minor: true },
  { part: 'ws', label: 'Weight-shift motor', from: 86, to: 121, dx: 12, dy: 17, minor: true },
  { part: 'coins', label: 'Coin ballast', from: 86, to: 121, dx: -14, dy: 11 },
  { part: 'rack', label: 'U-shaped track', from: 86, to: 121, dx: 2, dy: -25 },
  { part: 'controller', label: 'ESP32-S3', from: 150, to: 181, dx: 10, dy: -9 },
  { part: 'drivers', label: 'Stepper drivers', from: 150, to: 181, dx: 18, dy: 10 },
  { part: 'battery', label: 'Battery', from: 150, to: 181, dx: -14, dy: 13, minor: true },
  { part: 'main', label: 'Main drive motor', from: 150, to: 181, dx: -28, dy: -30, minor: true },
  { part: 'shell', label: 'Ø 220 mm', from: 204, to: 221, dx: 14, dy: -7 },
  { part: 'axle', label: 'Axle', from: 204, to: 221, dx: -13, dy: 27 },
];
