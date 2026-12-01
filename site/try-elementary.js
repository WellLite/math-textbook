(() => {
  const trials = window.MathTrials;
  const green = "#14664f", rust = "#9e422d", ink = "#233e36";
  const line = (x1, y1, x2, y2, color, width = 2) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}"/>`;
  const label = (x, y, text) =>
    `<text x="${x}" y="${y}" fill="${ink}" font-family="system-ui,sans-serif" font-size="15" text-anchor="middle">${text}</text>`;

  trials.mount("try-sign-intervals", ui => {
    let x = 2, inclusive = false;
    ui.range("检验 x", -2, 6, x, value => { x = value; draw(); }, 0.5);
    const mode = ui.button("把等于零也计入解", () => { inclusive = !inclusive; draw(); });
    const axis = value => 34 + (value + 2) * 39;
    function draw() {
      const product = (x - 1) * (x - 4);
      const sign = value => value === 0 ? "零" : value > 0 ? "正" : "负";
      const accepted = inclusive ? product <= 0 : product < 0;
      mode.setAttribute("aria-pressed", String(inclusive));
      const endpoints = [1, 4].map(v => `<circle cx="${axis(v)}" cy="63" r="5" stroke="${green}" stroke-width="2" fill="${inclusive ? green : "white"}"/>` + label(axis(v), 90, v)).join("");
      ui.draw(label(190, 22, inclusive ? "乘积 ≤ 0" : "乘积 < 0") +
        line(20,63,360,63,ink) + line(axis(1),63,axis(4),63,green,5) + endpoints +
        `<path d="M${axis(x)-5} 36h10l-5 14z" fill="${rust}"/>` +
        label(191,125,`x − 1 为${sign(x-1)}　 x − 4 为${sign(x-4)}`), "0 0 382 140");
      ui.status(`x = ${x}，乘积为 ${product}。${accepted ? "这个数属于解集。" : "这个数在解集之外。"}`);
    }
    draw();
  });

  trials.mount("try-sinusoid", ui => {
    let amplitude = 3, period = 12, shift = -1;
    ui.range("振幅（米）", 1, 4, amplitude, v => { amplitude = v; draw(); });
    ui.range("周期（小时）", 4, 16, period, v => { period = v; draw(); });
    ui.range("向上穿过中线的时刻（小时）", -4, 4, shift, v => { shift = v; draw(); });
    function draw() {
      const px = t => 32 + t * 14;
      const py = h => 82 - (h - 5) * 12;
      const path = Array.from({length: 241}, (_, i) => {
        const t = i / 10, h = 5 + amplitude * Math.sin(2 * Math.PI * (t - shift) / period);
        return `${i === 0 ? "M" : "L"}${px(t).toFixed(1)} ${py(h).toFixed(1)}`;
      }).join(" ");
      ui.draw(line(32,20,32,141,ink) + line(32,141,368,141,ink) +
        line(32,82,368,82,"#9cb2a6") + label(17,87,5) + label(32,162,0) +
        label(200,162,12) + label(364,162,24) + label(196,184,"时间（小时）") +
        `<path d="${path}" fill="none" stroke="${green}" stroke-width="3"/>`, "0 0 390 194");
      ui.status(`最高 ${5+amplitude} 米，最低 ${5-amplitude} 米。相邻两次峰值相隔 ${period} 小时；一次峰值出现在 t = ${shift+period/4} 小时。`);
    }
    draw();
  });
})();
