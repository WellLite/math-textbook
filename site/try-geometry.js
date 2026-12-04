// All lengths below are calculated from the same positions used to draw the figures.
(() => {
  const ink = '#29483e', teal = '#176956', clay = '#9a492f', guide = '#91a99e';
  const rounded = n => Number(n.toFixed(2));
  const radians = degrees => degrees * Math.PI / 180;

  function line(x1, y1, x2, y2, color = ink, width = 2, dashed = false) {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}"${dashed ? ' stroke-dasharray="5 4"' : ''}/>`;
  }
  function point(x, y, color, r = 4) {
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  }
  function label(x, y, text, color = ink, anchor = 'middle') {
    return `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-family="system-ui,sans-serif" font-size="16" stroke="#f8faf7" stroke-width="3" stroke-linejoin="round" paint-order="stroke">${text}</text>`;
  }

  window.MathTrials.mount('try-triangle-hinge', ui => {
    const ax = 124, ay = 140, unit = 38, bx = ax + 5 * unit;
    function tip(angle) {
      return {x:ax + 3 * unit * Math.cos(radians(angle)), y:ay - 3 * unit * Math.sin(radians(angle))};
    }
    function draw(angle) {
      const target = tip(60), current = tip(angle);
      const gap = Math.hypot(bx - current.x, ay - current.y) / unit;
      const reference = Math.sqrt(19);
      ui.draw(line(ax, ay, target.x, target.y, guide, 2, true)
        + line(target.x, target.y, bx, ay, guide, 2, true)
        + line(ax, ay, bx, ay, ink, 3)
        + line(ax, ay, current.x, current.y, teal, 3)
        + line(current.x, current.y, bx, ay, clay, 3)
        + point(ax, ay, ink) + point(bx, ay, ink) + point(current.x, current.y, teal)
        + label(ax - 8, ay + 20, 'A') + label(bx + 3, ay + 20, 'B')
        + label(current.x, current.y - 9, 'C', teal)
        + label((ax + bx) / 2, ay + 20, '5')
        + label((ax + current.x) / 2 - 13, (ay + current.y) / 2, '3', teal),
        '0 0 360 168');
      const comparison = angle === 60 ? '两幅三角形重合。' : angle < 60 ? '比样板短。' : '比样板长。';
      ui.status(`夹角 ${angle}°。第三边 BC 约长 ${gap.toFixed(2)}，虚线样板的第三边约长 ${reference.toFixed(2)}。${comparison}`);
    }
    ui.range('两杆夹角（度）', 30, 135, 90, draw, 5);
    draw(90);
  });

  window.MathTrials.mount('try-slope-ratio', ui => {
    let run = 4, grade = 0.75;
    const ox = 66, oy = 162, unit = 14;
    function draw() {
      const x = ox + run * unit, y = oy - run * grade * unit;
      const rise = run * grade, endX = ox + 14 * unit, endY = oy - 14 * grade * unit;
      const marks = `<path d="M${ox} ${oy} H${x} V${y} Z" fill="#d3e7dc"/>`
        + line(ox, oy, endX, endY, guide, 2, true)
        + line(ox, oy, x, oy) + line(x, oy, x, y, clay, 2)
        + line(ox, oy, x, y, teal, 3) + point(x, y, teal)
        + label((ox + x) / 2, oy + 20, run + ' 米')
        + label(x + 10, (oy + y) / 2 + 5, rise + ' 米', clay, 'start');
      ui.draw(marks, '0 0 330 191');
      ui.status(`前进 ${run} 米，升高 ${rise} 米。水平距离比高度多 ${run - rise} 米，每水平走 1 米升高 ${grade} 米。`);
    }
    ui.range('水平量到几米', 2, 12, run, value => { run = value; draw(); });
    const switchSlope = ui.button('换一条较缓的坡', () => {
      grade = grade === 0.75 ? 0.5 : 0.75;
      switchSlope.textContent = grade === 0.75 ? '换一条较缓的坡' : '换回原坡';
      draw();
    });
    draw();
  });

  window.MathTrials.mount('try-ellipse-string', ui => {
    let length = 10, progress = 25, pencil;
    const cx = 180, cy = 111, unit = 17, c = 3;
    const f1 = cx - c * unit, f2 = cx + c * unit;
    function draw() {
      const a = length / 2;
      let marks = line(f1, cy, f2, cy, guide, 2, true);
      if (pencil) pencil.disabled = a < c;
      if (a < c) {
        const end = f1 + length * unit;
        marks += line(f1, cy, end, cy, teal, 3) + point(end, cy, teal)
          + label(end, cy - 11, '绳端', teal);
        ui.status(`钉距 6，绳长 ${length}。把绳从左钉沿直线拉向右钉，还差 ${6 - length} 才够到。`);
      } else {
        const b = Math.sqrt(a * a - c * c), angle = 2 * Math.PI * progress / 100;
        const x = cx + a * Math.cos(angle) * unit, y = cy - b * Math.sin(angle) * unit;
        if (b > 0 && progress > 0) {
          marks += `<ellipse rx="${a * unit}" ry="${b * unit}" transform="translate(${cx} ${cy}) scale(1 -1)" fill="none" stroke="${guide}" stroke-width="2" pathLength="100" stroke-dasharray="${progress} 100"/>`;
        }
        marks += line(f1, cy, x, y, teal, 3) + line(x, y, f2, cy, clay, 2.5)
          + point(x, y, teal, 5) + label(x, y - 9, 'P', teal);
        const left = Math.hypot(x - f1, y - cy) / unit, right = Math.hypot(x - f2, y - cy) / unit;
        const split = `左段约 ${rounded(left)}，右段约 ${rounded(right)}，相加为 ${length}。`;
        ui.status(a === c ? split + '笔尖只能在两钉之间来回。' : split);
      }
      marks += point(f1, cy, ink) + point(f2, cy, ink)
        + label(f1, cy + 24, '左钉') + label(f2, cy + 24, '右钉');
      ui.draw(marks, '0 0 360 225');
    }
    ui.range('绳长（两钉相距 6）', 4, 12, length, value => { length = value; draw(); });
    pencil = ui.range('移动笔尖', 0, 100, progress, value => { progress = value; draw(); });
    draw();
  });

  window.MathTrials.mount('try-parabola-radii', ui => {
    let radius = 0.5, keep;
    const saved = new Set();
    const ox = 166, oy = 111, unit = 24, directrix = ox - unit, focus = ox + unit;
    // F is (1,0), the directrix is x = -1. On x = r - 1 the circle about
    // F meets it at y² = r² - (r - 2)² = 4(r - 1).
    function intersections(r) {
      if (r < 1) return [];
      const x = directrix + r * unit, h = 2 * Math.sqrt(r - 1) * unit;
      return h === 0 ? [[x, oy]] : [[x, oy - h], [x, oy + h]];
    }
    function draw() {
      let marks = line(directrix, 23, directrix, 198, ink, 2.5)
        + label(directrix, 17, 'ℓ')
        + line(directrix - radius * unit, 25, directrix - radius * unit, 198, guide, 1.8, true)
        + line(directrix + radius * unit, 25, directrix + radius * unit, 198, guide, 1.8, true)
        + `<circle cx="${focus}" cy="${oy}" r="${radius * unit}" fill="none" stroke="${teal}" stroke-width="2"/>`
        + point(focus, oy, ink) + label(focus + 10, oy + 19, 'F', ink, 'start');
      for (const r of saved) {
        if (r !== radius) {
          for (const [x, y] of intersections(r)) marks += point(x, y, guide, 4);
        }
      }
      const hits = intersections(radius);
      for (const [x, y] of hits) marks += point(x, y, clay, 5);
      if (keep) keep.disabled = !hits.length || saved.has(radius);
      ui.draw(marks, '0 0 345 210');
      const count = [...saved].reduce((sum, r) => sum + intersections(r).length, 0);
      ui.status(`距离取 ${radius}，圆和两条虚线共有 ${hits.length} 个交点。已留下 ${count} 个点。`);
    }
    ui.range('选定的距离', 0.5, 3.5, radius, value => { radius = value; draw(); }, 0.5);
    keep = ui.button('留下这次的交点', () => { saved.add(radius); draw(); });
    draw();
  });

  window.MathTrials.mount('try-skew-views', ui => {
    const topX = 104, topY = 100, sideX = 307, baseY = 151;
    function draw(height) {
      const level = baseY - height * 20;
      const marks = label(topX, 22, '从正上方看') + label(sideX, 22, '从正南方看')
        + line(204, 38, 204, 174, '#cad7ce', 1)
        + line(21, topY, 186, topY, teal, 3)
        + line(topX, 40, topX, 160, clay, 3, true)
        + point(topX, topY, ink, 3.5)
        + label(157, topY - 10, '东西向', teal)
        + label(topX + 9, 50, '南北向', clay, 'start')
        + line(226, baseY, 390, baseY, teal, 3)
        + line(sideX, baseY, sideX, level, guide, 2, true)
        + point(sideX, baseY, teal, 4) + point(sideX, level, clay, 5)
        + label(sideX + 8, level - 9, '南北向', clay, 'start')
        + label(sideX - 29, baseY + 20, '东西向', teal);
      ui.draw(marks, '0 0 406 184');
      ui.status(`东西向直线高度为 0，南北向直线高度为 ${height}。` +
        (height === 0 ? '两线在俯视图交叉处的高度也相同。' : `俯视图的交叉处，对应上下相隔 ${height} 个单位的两个点。`));
    }
    ui.range('南北向直线的高度', 0, 5, 0, draw);
    draw(0);
  });
})();

window.MathTrials.mount('try-equal-distance', ui => {
  const unit = 24;
  const px = x => 210 + unit * x;
  const py = y => 98 - unit * y;
  const found = new Set();
  let x = 1, y = 1;

  const segments = (x1, y1, x2, y2, color, width) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  const dot = (cx, cy, label, color, dx, dy) =>
    `<circle cx="${cx}" cy="${cy}" r="5" fill="${color}"/>` +
    `<text x="${cx + dx}" y="${cy + dy}" text-anchor="${dx < 0 ? 'end' : 'start'}" ` +
    `fill="${color}" stroke="#f8faf7" stroke-width="2.5" paint-order="stroke">${label}</text>`;
  let grid = '';
  for (let i = -5; i <= 5; i++) grid += segments(px(i), py(-3), px(i), py(3), '#d9e4dc', 1);
  for (let j = -3; j <= 3; j++) grid += segments(px(-5), py(j), px(5), py(j), '#d9e4dc', 1);

  function move(nx, ny) {
    x = Math.max(-5, Math.min(5, nx));
    y = Math.max(-3, Math.min(3, ny));
    if (x === 0) found.add(y);
    render();
  }
  const left = ui.button('向左', () => move(x - 1, y));
  const right = ui.button('向右', () => move(x + 1, y));
  const up = ui.button('向上', () => move(x, y + 1));
  const down = ui.button('向下', () => move(x, y - 1));
  const restart = ui.button('重新找点', () => {
    found.clear();
    move(1, 1);
  });

  function render() {
    left.disabled = x === -5; right.disabled = x === 5;
    up.disabled = y === 3; down.disabled = y === -3;
    restart.disabled = !found.size && x === 1 && y === 1;
    const atA = x === -2 && y === 0, atB = x === 2 && y === 0;
    const a = '#176956', b = '#9a492f';
    let marks = '';
    for (const height of found) {
      marks += `<circle cx="${px(0)}" cy="${py(height)}" r="6.7" stroke="#36564d" stroke-width="2" fill="none"/>`;
    }
    const lines = segments(px(-2), py(0), px(x), py(y), a, 2.4) +
      segments(px(2), py(0), px(x), py(y), b, 2.4);
    const points = dot(px(-2), py(0), atA ? 'P=A' : 'A', a, -9, 17) +
      dot(px(2), py(0), atB ? 'P=B' : 'B', b, 9, 17) +
      (atA || atB ? '' : dot(px(x), py(y), 'P', '#29483e', 8, -6));
    const bars = `<text x="54" y="207" fill="${a}">PA</text>` +
      segments(90, 201, 90 + unit * Math.hypot(x + 2, y), 201, a, 3) +
      `<text x="54" y="231" fill="${b}">PB</text>` +
      segments(90, 225, 90 + unit * Math.hypot(x - 2, y), 225, b, 3);
    ui.draw(grid + lines + points + marks + bars +
      '<rect class="trial-grid-hit" x="78" y="14" width="264" height="168" fill="transparent"/>', '0 0 420 244');
    const comparison = x === 0 ? '两段等长，这个点已留下。' : x < 0 ? 'PA 比 PB 短。' : 'PA 比 PB 长。';
    ui.status(comparison + '已找到 ' + found.size + ' 个不同的等距点。');
  }

  function place(event) {
    const transform = ui.svg.getScreenCTM();
    if (!transform) return;
    const pos = new DOMPoint(event.clientX, event.clientY).matrixTransform(transform.inverse());
    move(Math.round((pos.x - 210) / unit), Math.round((98 - pos.y) / unit));
  }
  ui.svg.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || !event.target.closest('.trial-grid-hit')) return;
    event.preventDefault();
    ui.svg.setPointerCapture(event.pointerId);
    place(event);
  });
  ui.svg.addEventListener('pointermove', event => {
    if (ui.svg.hasPointerCapture(event.pointerId)) place(event);
  });
  render();
});

window.MathTrials.mount('try-conic-axes', ui => {
  const originX = 155, originY = 114, scale = 64;
  function draw(angle) {
    const t = angle * Math.PI / 180;
    const sine = Math.sin(2 * t), cosine = Math.cos(2 * t);
    function axis(dx, dy, radius, color) {
      const px = originX + scale * radius * dx;
      const py = originY - scale * radius * dy;
      return '<path d="M' + (originX - 102 * dx) + ' ' + (originY + 102 * dy)
        + 'l' + (204 * dx) + ' ' + (-204 * dy) + '" stroke="' + color
        + '" stroke-width="1.5"/><circle cx="' + px + '" cy="' + py
        + '" r="4" fill="' + color + '"/>';
    }
    const sRadius = 2 / Math.sqrt(3 + sine), tRadius = 2 / Math.sqrt(3 - sine);
    ui.draw('<ellipse cx="155" cy="114" rx="' + scale * Math.SQRT2 + '" ry="' + scale
      + '" transform="rotate(45 155 114)" fill="#dcefe7" stroke="#276854" stroke-width="2"/>'
      + axis(Math.cos(t), Math.sin(t), sRadius, '#195e4a')
      + axis(-Math.sin(t), Math.cos(t), tRadius, '#954b31')
      + '<circle cx="155" cy="114" r="3" fill="#263e33"/>', '0 0 310 228');
    const mixed = Math.abs(cosine) < 1e-10 ? 0 : 2 * cosine;
    ui.status('转过 ' + angle + '°。两个正向半径分别为 ' + sRadius.toFixed(2)
      + ' 和 ' + tRadius.toFixed(2) + '。新方程中交叉项 st 的系数为 '
      + mixed.toFixed(2) + '。' + (mixed === 0 ? '两个方向正好沿椭圆的主轴。' : '椭圆的位置保持固定。'));
  }
  ui.range('坐标轴转角（度）', 0, 90, 0, draw, 5);
  draw(0);
});

window.MathTrials.mount('try-circle-bounds', ui => {
  function polygon(sides, radius, offset, color) {
    const points = [];
    for (let i = 0; i < sides; i++) {
      const angle = 2 * Math.PI * (i + offset) / sides;
      points.push([138 + radius * Math.cos(angle), 112 + radius * Math.sin(angle)].join(','));
    }
    return '<polygon points="' + points.join(' ') + '" fill="none" stroke="' + color + '" stroke-width="2.5"/>';
  }
  function draw(halvings) {
    const n = 4 * 2 ** halvings, angle = Math.PI / n;
    const inside = 2 * n * Math.sin(angle), outside = 2 * n * Math.tan(angle);
    const text = (y, s, color) => '<text x="245" y="' + y
      + '" fill="' + color + '" font-family="system-ui,sans-serif" font-size="15">' + s + '</text>';
    ui.draw(polygon(n, 74 / Math.cos(angle), 0, '#a34c2d')
      + '<circle cx="138" cy="112" r="74" fill="none" stroke="#233d34" stroke-width="2"/>'
      + polygon(n, 74, 0.5, '#187966') + text(67, '半径取 1', '#233d34')
      + text(99, '内周长 ' + inside.toFixed(5), '#187966')
      + text(127, '外周长 ' + outside.toFixed(5), '#a34c2d')
      + text(161, '相差 ' + (outside - inside).toFixed(5), '#233d34'), '0 0 405 224');
    ui.status('每个正多边形有 ' + n + ' 条边。圆周长被夹在 '
      + (Math.floor(inside * 1e5) / 1e5).toFixed(5) + ' 和 ' + (Math.ceil(outside * 1e5) / 1e5).toFixed(5) + ' 之间。');
  }
  ui.range('把每个圆心角平分几次', 0, 5, 0, draw);
  draw(0);
});
