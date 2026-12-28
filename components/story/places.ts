/*
  Where things stand in the two rooms, in drawing units (each room is about
  1000 wide). rooms.ts draws them there and motion.ts moves them from there.
*/

export const FLOOR = 690;
export const DESK = 520; // the top of your desk
export const EDGE = 24; // how thick it is
export const WINDOW = { x: 92, y: 34, w: 816, h: 404 };
export const SKY = { x: 62, y: 26, w: 876 }; // the skyline, a little wider than the window so its soft edges are hidden
export const SCREEN = { x: 392, y: 268, w: 336, h: 226 };
// On the screen, from its corner: the list of clients and the open return beside it
export const LIST = { y: 24, step: 33 };
export const SHEET = { x: 118, y: 54, step: 16.5 };
export const PILE = { x: 128, y: DESK, w: 156, step: 14, count: 14, done: 12 };
export const READY = { x: 800, y: DESK };

/** Where things stand in your office, for motion.ts to move them by */
export const OFFICE = { window: WINDOW, sky: SKY, screen: SCREEN, list: LIST, sheet: SHEET, pile: PILE, ready: READY, floor: FLOOR };

/** Where the three people sit at the delivery center, and how high the return is held */
export const TEAM_X = [190, 500, 810];
export const DELIVERY = { team: TEAM_X, card: 168 };
