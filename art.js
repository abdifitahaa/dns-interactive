// Orthographic projection. Each face is drawn in its own local coordinates.
const colors = [
  "#aff952",
  "#a9f44a",
  "#679fff",
  "#b390ff",
  "#ffae56",
  "#54dfc9",
];
function model(i, suffix) {
  const c = colors[i],
    a = 0.86,
    b = 0.395;
  let drawing = "";
  function face(x, y, z, plane, body) {
    const basis = {
      top: [a, b, -a, b],
      front: [a, b, 0, 1],
      side: [a, -b, 0, 1],
    }[plane];
    drawing +=
      '<g transform="matrix(' +
      basis.join(" ") +
      " " +
      (90 + a * (x - y)) +
      " " +
      (125 + b * (x + y) - z) +
      ')">' +
      body +
      "</g>";
  }
  function rect(x, y, w, h, f, r = 0) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${r}"/>`;
  }
  function box(x, y, z, w, d, h, top, front, side) {
    face(x, y + d, z + h, "front", rect(0, 0, w, h, front));
    face(x + w, y + d, z + h, "side", rect(0, 0, d, h, side));
    face(x, y, z + h, "top", rect(0, 0, w, d, top));
  }
  const white = ["#fff", "#dfe5ec", "#aebac9"],
    dark = ["#425061", "#26303e", "#111927"];
  const repeat = (n, fn) => Array.from({ length: n }, (_, j) => fn(j)).join("");
  box(-47, -47, 0, 94, 94, 6, "#dee6ed", "#bac5d3", "#96a4b5");
  box(-47, -47, 6, 94, 94, 4, c, c, c);
  box(-48, -48, 10, 96, 96, 6, ...white);
  if (!i) {
    box(-38, -26, 16, 76, 55, 4, ...dark);
    face(
      -38,
      -26,
      20,
      "top",
      rect(0, 0, 76, 55, "#b8c5d2") +
        repeat(5, (j) =>
          repeat(12, (k) => rect(4 + k * 5.8, 5 + j * 6, 5, 5, "#273142", 1)),
        ) +
        rect(26, 38, 25, 14, "#91a0b1", 2),
    );
    box(-38, -29, 20, 76, 4, 61, ...dark);
    face(
      -38,
      -25,
      81,
      "front",
      rect(3, 3, 70, 54, "#19232e") +
        rect(7, 7, 62, 6, "#495567", 2) +
        repeat(3, (k) => rect(10 + 4 * k, 9, 2, 2, c, 1)) +
        '<g stroke="' +
        c +
        '" fill="none" stroke-width="1.8"><circle cx="38" cy="34" r="15"/><ellipse cx="38" cy="34" rx="7" ry="15"/><path d="M23 34h30M25 27h26M25 41h26"/></g>',
    );
  } else {
    const count = [0, 3, 1, 2, 2, 3][i];
    for (let j = 0; j < count; j++) {
      const z = 16 + 20 * j;
      box(-32, -32, z, 64, 64, 5, ...dark);
      box(-36, -36, z + 5, 72, 72, 15, ...white);
      face(
        -36,
        36,
        z + 20,
        "front",
        rect(4, 2, 64, 11, "#253143", 2) +
          rect(9, 5, 23, 4, c, 1) +
          repeat(3, (k) =>
            rect(51 + 5 * k, 6, 3, 3, k === 2 ? c : "#8795a5", 1),
          ),
      );
      face(
        36,
        36,
        z + 20,
        "side",
        repeat(14, (k) => rect(9 + 4 * k, 3, 2, 9, "#79889a", 1)),
      );
    }
    const top = 16 + count * 20;
    if (i === 2) {
      drawing +=
        '<defs><radialGradient id="o" cx=".3" cy=".2" r=".8"><stop stop-color="#9fceff"/><stop offset="1" stop-color="#316aea"/></radialGradient></defs><g transform="translate(90 50) rotate(17)" stroke="#e3f5ff" stroke-width="1.6" fill="none"><circle r="37" fill="url(#o)"/><ellipse rx="17" ry="37"/><ellipse rx="31" ry="37"/><ellipse rx="37" ry="12"/><path d="M-31 -20Q0 -5 31 -20M-31 20Q0 35 31 20M0 -37V37"/></g>';
    } else if (i === 3) {
      box(-28, -20, top, 56, 40, 44, "#c6acff", "#9162ed", "#663ecc");
      face(
        -28,
        20,
        top + 44,
        "front",
        '<text x="28" y="28" fill="white" font-family="Arial" font-weight="bold" font-size="' +
          (suffix.length > 4 ? 11 : 18) +
          '" text-anchor="middle">' +
          suffix.slice(0, 8) +
          "</text>",
      );
    } else if (i === 4) {
      drawing +=
        '<path d="M90 17L121 29V48Q121 73 90 87Q59 73 59 48V29Z" fill="#da7319"/><path d="M87 14L118 26V45Q118 70 87 84Q56 70 56 45V26Z" fill="#ffa343"/><path d="M71 46l11 11 20-23" stroke="white" fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>';
    } else {
      face(
        -25,
        -25,
        top,
        "top",
        rect(0, 0, 50, 50, c, 9) +
          (i === 1 ?
            '<path d="M10 18H39L31 10M40 32H11L19 40" stroke="#263834" fill="none" stroke-width="5" stroke-linejoin="round"/>'
          : '<path d="M18 14L7 25 18 36M32 14L43 25 32 36M28 10L22 40" stroke="#16524c" fill="none" stroke-width="4"/>'),
      );
    }
  }
  return '<svg viewBox="0 0 180 180" aria-hidden="true">' + drawing + "</svg>";
}
