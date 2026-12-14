import { useEffect } from "react";

/* ------------------------------------------------------------------
   Pixel-art hand cursor for the WHOLE page (like the Work reel).
   #  = black outline   .  = white fill   (space) = transparent
   open    -> everywhere
   point   -> links + buttons
   grab    -> while the mouse button is held down
------------------------------------------------------------------- */
const HANDS = {
  open: {
    hot: [8, 8],
    rows: [
      "       ##       ",
      "   ## #..# ##   ",
      "  #..##..##..#  ",
      "  #..##..##..# #",
      "   #..#..#..##.#",
      "   #..#..#..#..#",
      " ## #........#.#",
      "#..##..........#",
      "#...#.........# ",
      " #............# ",
      "  #...........# ",
      "  #..........#  ",
      "   #.........#  ",
      "    #.......#   ",
      "     #......#   ",
      "     ########   ",
    ],
  },
  grab: {
    hot: [8, 8],
    rows: [
      "                ",
      "                ",
      "                ",
      "    ## ## ##    ",
      "   #..#..#..##  ",
      "   #.........#.#",
      "    #..........#",
      "   ##..........#",
      "  #.#..........#",
      "  #............#",
      "   #..........# ",
      "    #.........# ",
      "     #.......#  ",
      "     #.......#  ",
      "     #########  ",
      "                ",
    ],
  },
  point: {
    hot: [5, 0],
    rows: [
      "     ##         ",
      "    #..#        ",
      "    #..#        ",
      "    #..#        ",
      "    #..###      ",
      "    #..#..##    ",
      "    #..#..#.#   ",
      " ## #..#..#..#  ",
      "#..##........#  ",
      "#...#........#  ",
      " #...........#  ",
      "  #..........#  ",
      "  #.........#   ",
      "   #........#   ",
      "    #......#    ",
      "    ########    ",
    ],
  },
};

const SCALE = 2; // 16px art -> 32px cursor

function toCursor({ rows, hot }, fallback) {
  let rects = "";
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === " ") return;
      const fill = ch === "#" ? "#000" : "#fff";
      rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${fill}"/>`;
    });
  });
  const size = 16 * SCALE;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 16 16" shape-rendering="crispEdges">${rects}</svg>`;
  const url = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  return `url("${url}") ${hot[0] * SCALE} ${hot[1] * SCALE}, ${fallback}`;
}

export default function Cursor() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const open = toCursor(HANDS.open, "grab");
    const grab = toCursor(HANDS.grab, "grabbing");
    const point = toCursor(HANDS.point, "pointer");

    const style = document.createElement("style");
    style.id = "pixel-cursor";
    style.textContent = `
      html, body, *, *::before, *::after { cursor: ${open} !important; }
      a, a *, button, button *, label, select, summary, [role="button"],
      [data-cursor="point"], [data-cursor="point"] * { cursor: ${point} !important; }
      input, textarea, [contenteditable="true"] { cursor: text !important; }
      html.is-grabbing, html.is-grabbing * { cursor: ${grab} !important; }
    `;
    document.head.appendChild(style);

    const html = document.documentElement;
    const down = (e) => {
      if (e.button !== 0) return;
      if (e.target.closest("input, textarea, a, button")) return;
      html.classList.add("is-grabbing");
    };
    const up = () => html.classList.remove("is-grabbing");
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("blur", up);

    return () => {
      style.remove();
      up();
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("blur", up);
    };
  }, []);

  return null;
}
