export const STOPS = 9,
  STEP = (Math.PI * 2) / STOPS,
  SECONDS = 120,
  SPEED = 1.03,
  ZONE = 0.36,
  PERFECT = 0.14,
  GOAL = 6;
export const R = 10,
  LAT = 0.61;
export const signs = [
  "box",
  "heart",
  "star",
  "box",
  "moon",
  "leaf",
  "box",
  "bolt",
  "drop",
];
export const colors = [
  "#107886",
  "#ef4267",
  "#ed8b16",
  "#107886",
  "#924ed5",
  "#1ca55a",
  "#107886",
  "#ee6627",
  "#2775db",
];
export const prefix = "pg:parcel-planet:";
export const icons = {
  box: "M2 6 12 1 22 6 12 11ZM2 8 11 13V23L2 18ZM22 8 13 13V23L22 18Z",
  heart: "M12 22 3 13C-4 5 6 -2 12 5 18 -2 28 5 21 13Z",
  star: "M12 1 15.6 8 23.5 9 18 14.5 19 23 12 19 5 23 6 14.5 .5 9 8.4 8Z",
  moon: "M16 2C10 10 16 17 23 15A11 11 0 1 1 16 2",
  leaf: "M3 22 8 15 18 6 6 14 4 17Q-1 5 22 2 22 24 9 19L5 23Z",
  bolt: "M14 0 2 14H10L8 24 22 9H14Z",
  drop: "M12 0C11 4 3 10 3 15A9 9 0 0 0 21 15C21 10 13 4 12 0",
};
