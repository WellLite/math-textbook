(() => {
  const trials = window.MathTrials;
  const ink = "#29483e", green = "#176956", brown = "#9a492f";
  const line = "#91a99e", pale = "#d3e7dc", warm = "#f3dfcc", paper = "#fffdf8";

  function text(x, y, value, {size = 18, color = ink, align = "middle", bold = false} = {}) {
    return `<text x="${x}" y="${y}" text-anchor="${align}" font-family="system-ui, sans-serif" font-size="${size}" font-weight="${bold ? 650 : 400}" fill="${color}">${value}</text>`;
  }

  function box(x, y, width, height, fill, stroke = line) {
    return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
  }

  function route(d, color, width = 2) {
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
  }

  trials.mount("try-conditional", ui => {
    let verified = true;
    let dated = true;
    const verifyButton = ui.button("已核实", () => { verified = !verified; render(); });
    const dateButton = ui.button("有日期", () => { dated = !dated; render(); });

    function render() {
      verifyButton.setAttribute("aria-pressed", String(verified));
      dateButton.setAttribute("aria-pressed", String(dated));
      const violates = verified && !dated;
      ui.draw([
        text(88, 28, "核实栏"), text(252, 28, "日期栏"),
        box(14, 40, 149, 44, verified ? pale : paper),
        box(177, 40, 149, 44, dated ? pale : paper, violates ? brown : line),
        text(88, 69, verified ? "已核实" : "未核实", {bold: true}),
        text(252, 69, dated ? "3 月 12 日" : "空白", {bold: true, color: violates ? brown : ink})
      ].join(""), "0 0 340 99");
      if (violates) {
        ui.status("这一行违规。它已核实，日期栏却是空的。");
      } else if (verified) {
        ui.status("这一行符合规则。它已核实，也填了日期。");
      } else {
        ui.status(`这一行没有违规。它尚未核实，规则允许日期栏${dated ? "先填好" : "留空"}。`);
      }
    }
    render();
  });

  trials.mount("try-mapping", ui => {
    let east = false;
    let west = false;
    const eastButton = ui.button("丙连向东站", () => { east = !east; render(); });
    const westButton = ui.button("丙连向西站", () => { west = !west; render(); });

    function connection(fromY, toY, color) {
      const d = `M86 ${fromY} C152 ${fromY} 192 ${toY} 248 ${toY}`;
      return route(d, color, 2.5) + route(`M240 ${toY - 4} l8 4 -8 4`, color, 2.5);
    }

    function render() {
      eastButton.setAttribute("aria-pressed", String(east));
      westButton.setAttribute("aria-pressed", String(west));
      const rows = [50, 96, 142], stations = [57, 125];
      const chart = [
        text(55, 19, "观测记录"), text(283, 19, "来源站"),
        connection(rows[0], stations[0], line), connection(rows[1], stations[0], line)
      ];
      if (east) chart.push(connection(rows[2], stations[0], green));
      if (west) chart.push(connection(rows[2], stations[1], green));
      ["甲", "乙", "丙"].forEach((name, i) => {
        chart.push(box(25, rows[i] - 16, 60, 32, i === 2 ? pale : paper), text(55, rows[i] + 6, name));
      });
      ["东站", "西站"].forEach((name, i) => {
        chart.push(box(250, stations[i] - 18, 66, 36, paper), text(283, stations[i] + 6, name));
      });
      ui.draw(chart.join(""), "0 0 340 170");
      const result = east && west ? "查丙得到东站和西站两个候选。仅凭这张表，无法确定该用哪一站继续查。" :
        east || west ? `查丙得到${east ? "东站" : "西站"}。三条记录各有唯一的来源，甲和乙同到东站也不妨碍查询。` :
        "查甲、乙都能得到东站。查丙时没有连线可走，这张表漏掉了一个输入。";
      ui.status(result);
    }
    render();
  });

  trials.mount("try-induction", ui => {
    let stride = 1;
    let secondStart = false;
    const strideButton = ui.button("每次跨两项", () => { stride = stride === 1 ? 2 : 1; render(); });
    const startButton = ui.button("也验证第 2 项", () => { secondStart = !secondStart; render(); });

    function render() {
      strideButton.setAttribute("aria-pressed", String(stride === 2));
      startButton.setAttribute("aria-pressed", String(secondStart));
      const count = 8;
      const known = new Set(secondStart ? [1, 2] : [1]);
      const x = n => 24 + 42 * (n - 1);
      const chart = [text(171, 22, `起点 ${secondStart ? "1、2" : "1"}　·　每次推进 ${stride} 项`)];
      for (let n = 1; n + stride <= count; n++) {
        if (!known.has(n)) continue;
        known.add(n + stride);
        if (stride === 1) {
          const tip = x(n + 1) - 13;
          chart.push(route(`M${x(n) + 13} 69 H${tip} m-4 -3 4 3 -4 3`, green));
        } else {
          const sign = n % 2 ? -1 : 1;
          const y = 69 + sign * 11;
          const bend = y + sign * 30;
          const tip = x(n + stride) - 8;
          chart.push(route(`M${x(n) + 8} ${y} Q${x(n + 1)} ${bend} ${tip} ${y} m-6 ${sign} 6 ${-sign} -1 ${6 * sign}`, green));
        }
      }
      for (let n = 1; n <= count; n++) {
        const reached = known.has(n);
        chart.push(`<circle cx="${x(n)}" cy="69" r="13" fill="${reached ? green : paper}" stroke="${reached ? green : line}" stroke-width="1.7"${reached ? "" : ' stroke-dasharray="3 2"'}/>`);
        chart.push(text(x(n), 75, n, {color: reached ? paper : ink, bold: reached}));
      }
      ui.draw(chart.join(""), "0 0 342 108");
      ui.status(stride === 1 ? `从第 1 项逐项推进，所有正整数下标都能到达。${secondStart ? "第 2 项本可由第 1 项推出，单独验证它没有增加覆盖范围。" : ""}` :
        secondStart ? "从 1 可接出所有奇数下标，从 2 可接出所有偶数下标。两条链合起来覆盖全部正整数。" :
        "从 1 只能接出 3、5、7 等奇数下标。第 2、4、6、8 项的真假，还无法由这套步骤确定。");
    }
    render();
  });

  trials.mount("try-overlap", ui => {
    const length = 2;
    let overlap = 0.5;
    let count = 3;
    ui.range("每处搭接（米）", 0, 1.5, overlap, value => { overlap = value; render(); }, 0.25);
    ui.range("材料段数", 1, 4, count, value => { count = value; render(); });

    function render() {
      const origin = 30, scale = 37;
      const end = length + (count - 1) * (length - overlap);
      const chart = [];
      for (let index = 0; index < count; index++) {
        const start = origin + index * (length - overlap) * scale;
        const y = 20 + index * 25;
        chart.push(text(16, y + 11, index + 1, {size: 14}));
        chart.push(box(start, y, length * scale, 13, index % 2 ? warm : pale, index % 2 ? brown : green));
      }
      const y = 20 + (count - 1) * 25 + 35;
      const right = origin + end * scale;
      chart.push(route(`M${origin} ${y - 5} v10 m0 -5 H${right} m0 -5 v10`, green));
      chart.push(text((origin + right) / 2, y + 26, `覆盖 ${end} 米`, {color: green, bold: true}));
      ui.draw(chart.join(""), "0 0 350 165");
      ui.status(count === 1 ? "只铺第一段，用料和覆盖都是 2 米。没有接头，调整搭接量不会移动右端。" :
        `${count} 段共用料 ${count * length} 米，覆盖 ${end} 米。${overlap === 0 ? "材料首尾相接，每添一段，右端都前移 2 米。" : `每添一段，起头的 ${overlap} 米压在前面，右端只前移 ${length - overlap} 米。`}`);
    }
    render();
  });
})();
