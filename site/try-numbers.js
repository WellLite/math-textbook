// The same controls work with a mouse, touch, or keyboard.
(() => {
  'use strict';
  const trials = window.MathTrials;
  const ink = '#29483e', green = '#176956', rust = '#9a492f';
  const guide = '#91a99e', mint = '#d3e7dc', peach = '#f3dfcc', paper = '#fffdf7';
  const line = (x1,y1,x2,y2,color=guide,width=1) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}"/>`;
  const dot = (x,y,r,fill,stroke=fill) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
  const label = (x,y,s,anchor='middle',color=ink,size=16) =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-family="system-ui,sans-serif" fill="${color}">${s}</text>`;
  const rect = (x,y,w,h,fill,stroke=guide) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}"/>`;

  trials.mount('try-match-spacing', ui => {
    let separation = 40, extra = false;
    const top = i => 117 + i * 40;
    const bottom = i => 177 + (i - 1.5) * separation;
    function draw() {
      let svg = label(20,44,'上排','start') + label(20,110,'下排','start');
      for (let i=0; i<4; i++) {
        svg += line(top(i),43,bottom(i),104,guide,2) +
          dot(top(i),43,7,green) + dot(bottom(i),104,7,mint,green);
      }
      if (extra) {
        const x = bottom(4);
        svg += dot(x,104,8,peach,rust) + label(x,137,'未配对','middle',rust,14);
      }
      ui.draw(svg,'0 0 420 148');
      if (extra) {
        ui.status('四对连线仍然成立。新添的下排点没有上排的点与它配对。');
      } else if (separation === 40) {
        ui.status('上下两排已对齐。沿一条连线看看它的两端，再拉宽下排。');
      } else {
        ui.status('每个点仍恰好接一条线，两排一样多。');
      }
    }
    ui.range('下排点距是上排的几倍', 1, 2, 1, value => { separation = 40 * value; draw(); }, 0.1);
    const toggle = ui.button('下排添一个点', () => {
      extra = !extra;
      toggle.textContent = extra ? '移去新添的点' : '下排添一个点';
      draw();
    });
    draw();
  });

  trials.mount('try-subtract-gap', ui => {
    let available = 7;
    let requested = 4;
    let paired = 0;

    function row(count, y, isAvailable) {
      let drawing = label(18, y + 5, isAvailable ? '已有' : '要取', 'start');
      for (let i = 0; i < count; i++) {
        const x = 92 + 34 * i;
        if (i < paired) {
          drawing += dot(x, y, 8, paper, guide) + line(x - 8, y + 8, x + 8, y - 8, ink);
        } else {
          drawing += dot(x, y, 8, isAvailable ? mint : paper, isAvailable ? green : rust);
        }
      }
      return drawing;
    }

    function draw() {
      let drawing = '';
      for (let i = 0; i < paired; i++) {
        const x = 92 + 34 * i;
        drawing += line(x, 43, x, 86, guide);
      }
      drawing += row(available, 35, true) + row(requested, 94, false);
      drawing += label(210, 138, `已划去 ${paired} 对`);
      ui.draw(drawing, '0 0 420 154');

      take.disabled = paired === Math.min(available, requested);
      reset.disabled = paired === 0;
      if (requested === 0) {
        ui.status(`一个也不用取，原有的 ${available} 个都保留。0 + ${available} = ${available}。`);
      } else if (paired === requested) {
        const left = available - paired;
        ui.status(`要取的 ${requested} 个都配到了，已有的一排还剩 ${left} 个。加回去检验：${requested} + ${left} = ${available}。`);
      } else if (paired === available) {
        ui.status(`已有的一排用完了，还有 ${requested - paired} 个圈没配到。${requested} 加上任何自然数都不能得到 ${available}。`);
      } else {
        ui.status(paired === 0 ? '按一次按钮，上下各划去一个。你预计哪一排会先用完？'
          : `还有 ${available - paired} 个可取，${requested - paired} 个圈等着配。下一对该划在哪里？`);
      }
    }

    ui.range('已有几个', 0, 9, available, value => { available = value; paired = 0; draw(); });
    ui.range('要取几个', 0, 9, requested, value => { requested = value; paired = 0; draw(); });
    const take = ui.button('划去一对', () => { paired++; draw(); });
    const reset = ui.button('从头再配', () => { paired = 0; draw(); });
    draw();
  });

  trials.mount('try-array-transpose', ui => {
    let place = 7; // row-major index, starting at zero
    const cell = 28;
    function array(x,y,rows,cols,selectedRow,selectedCol,transposed) {
      let svg = rect(x,y,cols*cell,rows*cell,paper);
      svg += rect(x+selectedCol*cell,y+selectedRow*cell,cell,cell,mint,green);
      for (let r=1; r<rows; r++) svg+=line(x,y+r*cell,x+cols*cell,y+r*cell);
      for (let c=1; c<cols; c++) svg+=line(x+c*cell,y,x+c*cell,y+rows*cell);
      svg+=dot(x+(selectedCol+.5)*cell,y+(selectedRow+.5)*cell,5,green);
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const index = transposed ? col * 4 + row : row * 4 + col;
          svg += `<rect x="${x + col * cell}" y="${y + row * cell}" width="${cell}" height="${cell}" fill="transparent" data-cell="${index}" style="cursor:pointer"/>`;
        }
      }
      return svg;
    }
    function draw() {
      const row = Math.floor(place/4), col = place%4;
      let svg = label(101,22,'3 行 4 列') + label(310,22,'4 行 3 列');
      svg += array(45,56,3,4,row,col,false) + array(268,42,4,3,col,row,true);
      svg += line(179,99,241,99,guide,2) + line(235,94,241,99,guide,2) + line(235,104,241,99,guide,2);
      svg += label(101,181,`第 ${row+1} 行 · 第 ${col+1} 列`) +
        label(310,181,`第 ${col+1} 行 · 第 ${row+1} 列`);
      ui.draw(svg,'0 0 420 196');
      ui.status(`左边的第 ${place+1} 格：(${row+1}, ${col+1}) 换成 (${col+1}, ${row+1})。`);
    }
    const picker = ui.range('左图逐行数的格号（也可直接点图）', 1, 12, place + 1, value => {
      place = value - 1;
      draw();
    });
    ui.svg.addEventListener('click', event => {
      const cell = event.target.closest('[data-cell]');
      if (!cell) return;
      place = Number(cell.dataset.cell);
      picker.value = place + 1;
      draw();
    });
    draw();
  });

  trials.mount('try-integer-pairs', ui => {
    // p paired moves and three unpaired moves to the left.
    let pairs = 2;
    function draw() {
      let svg = label(16,47,`向右 ${pairs} 步`,'start') +
        label(16,106,`向左 ${pairs+3} 步`,'start');
      for (let i=0; i<pairs+3; i++) {
        const x = 119+i*32;
        if (i<pairs) {
          svg+=line(x,48,x,93,guide,2)+dot(x,42,7,mint,green)+dot(x,100,7,mint,green);
        } else {
          svg+=dot(x,100,7,peach,rust);
        }
      }
      svg+=label(207,149,`记录 (${pairs}, ${pairs+3})`);
      ui.draw(svg,'0 0 420 164');
      ui.status(pairs ? `抵消 ${pairs} 对来回后，只剩向左的 3 步。` : '已没有可以抵消的来回，只剩向左的 3 步。');
      plus.disabled=pairs===6;
      minus.disabled=pairs===0;
    }
    const plus=ui.button('添一对来回',()=>{ if(pairs<6) pairs++; draw(); });
    const minus=ui.button('消去一对来回',()=>{ if(pairs>0) pairs--; draw(); });
    draw();
  });

  trials.mount('try-common-grid', ui => {
    let parts=6;
    function draw() {
      const x=83, width=312;
      let svg=label(239,24,`同一整段分成 ${parts} 格`);
      for (const [d,y,fill,stroke] of [[6,47,mint,green],[4,107,peach,rust]]) {
        svg+=label(59,y+16,`1/${d}`,'end') +rect(x,y,width,23,paper)+rect(x,y,width/d,23,fill,fill);
        for(let j=0;j<=parts;j++) svg+=line(x+j*width/parts,y,x+j*width/parts,y+23,guide);
        svg+=line(x+width/d,y-5,x+width/d,y+27,stroke,3);
        svg+=label(x,y+43,parts%d===0?`正好 ${parts/d} 格`:'右端落在格内','start',stroke,14);
      }
      ui.draw(svg,'0 0 420 164');
      if(parts%12===0) {
        const a=parts/6,b=parts/4;
        ui.status(`两段都能用整格计数。${a} 格加 ${b} 格共 ${a+b} 格，和是 ${a+b}/${parts}。`);
      } else if(parts%6===0 || parts%4===0) {
        ui.status(`只有 ${parts%6===0?'1/6':'1/4'} 的右端对准了刻线；这个分法还不能用整格数完两段。`);
      } else {
        ui.status('两个右端都落在格内，还不能把它们都写成整数个这样的小格。');
      }
    }
    ui.range('整段的格数',1,24,parts,value=>{ parts=value; draw(); });
    draw();
  });

  function dyadic(n,d) {
    while(d>1 && n%2===0) { n/=2; d/=2; }
    return d===1?String(n):`${n}/${d}`;
  }
  trials.mount('try-rational-cut', ui => {
    let low=1,high=2,den=1;
    const maxDen=64;
    function draw(message) {
      const m=low+high,d=2*den,mid=dyadic(m,d);
      const x1=72,x2=348,center=(x1+x2)/2;
      const overview=x=>72+(x-1)*(x2-x1);
      let svg=label(20,26,'原区间','start',ink,14)+line(x1,24,x2,24,guide,2);
      svg+=line(overview(low/den),24,overview(high/den),24,green,6);
      svg+=label(x1,47,'1','middle',ink,14)+label(x2,47,'2','middle',ink,14);
      svg+=label(center,78,`当前区间 · 宽 ${dyadic(1,den)}`);
      svg+=line(x1,106,x2,106,guide,2)+dot(x1,106,5,mint,green)+dot(x2,106,5,peach,rust);
      svg+=label(x1,138,dyadic(low,den),'middle',green)+label(x2,138,dyadic(high,den),'middle',rust);
      if(den<maxDen) svg+=dot(center,106,5,ink)+label(center,138,mid);
      ui.draw(svg,'0 0 420 155');
      lower.disabled=upper.disabled=den===maxDen;
      reset.disabled=den===1&&!message;
      const next=den===maxDen?'两端相差 1/64。继续同样的判定，宽度还会再减半。'
        :`中点为 ${mid}。将它的平方与 2 比较，该用它换掉哪一端？`;
      ui.status((message?message+' ':'')+next);
    }
    function choose(isLower) {
      if(den===maxDen) return;
      const m=low+high,d=2*den,below=m*m<2*d*d;
      const reason=`${dyadic(m,d)} 的平方是 ${m*m}/${d*d}，${below?'小于':'大于'} ${2*d*d}/${d*d}（即 2）`;
      if(isLower!==below) {
        draw(reason+`，应替换${below?'左':'右'}端。区间还在原处。`);
        return;
      }
      low=below?m:2*low;
      high=below?2*high:m;
      den=d;
      draw(reason+`，已成为新的${below?'左':'右'}端。`);
    }
    const lower=ui.button('用中点替换左端',()=>choose(true));
    const upper=ui.button('用中点替换右端',()=>choose(false));
    const reset=ui.button('回到 1 和 2',()=>{ low=1;high=2;den=1;draw(); });
    draw();
  });

  const signed=n=>String(n).replace('-','−');
  const coords=(x,y)=>`(${signed(x)}, ${signed(y)})`;
  trials.mount('try-complex-turn', ui => {
    let a=2,b=1,turns=0;
    const ox=212,oy=119,unit=36;
    const px=x=>ox+x*unit,py=y=>oy-y*unit;
    function arrow(x,y,color,width,dash=false) {
      if(x===0&&y===0) return dot(ox,oy,4,color);
      const dx=x*unit,dy=-y*unit,k=8/Math.hypot(dx,dy),hx=px(x),hy=py(y);
      const attr=dash?' stroke-dasharray="5 4"':'';
      return `<path d="M ${ox} ${oy} L ${hx} ${hy}" fill="none" stroke="${color}" stroke-width="${width}"${attr}/>`+
        `<path d="M ${hx-k*dx/1.05-k*dy/2} ${hy-k*dy/1.05+k*dx/2} L ${hx} ${hy} L ${hx-k*dx/1.05+k*dy/2} ${hy-k*dy/1.05-k*dx/2}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
    }
    function draw() {
      let x=a,y=b,svg='';
      for(let i=-2;i<=2;i++) {
        svg+=line(px(i),py(-2.3),px(i),py(2.3),guide,i===0?1.8:.7);
        svg+=line(px(-2.3),py(i),px(2.3),py(i),guide,i===0?1.8:.7);
      }
      svg+=label(px(2.65),oy+5,'实','start',ink,14)+label(ox,py(2.55),'虚','middle',ink,14);
      svg+=label(px(1),oy+15,'1','middle',ink,13)+label(ox-8,py(1)+4,'i','end',ink,14);
      for(let k=0;k<turns%4;k++) [x,y]=[-y,x];
      if(turns%4!==0) {
        svg+=arrow(a,b,green,2,true);
        const previousX=y,previousY=-x;
        if(turns%4!==1) svg+=arrow(previousX,previousY,guide,1.7,true);
      }
      if(turns>0 && (a!==0||b!==0)) {
        // For a positive quarter turn in mathematical coordinates SVG runs
        // counterclockwise in screen space (sweep flag 0).
        const radius=16, len=Math.hypot(x,y);
        const startX=ox+radius*y/len,startY=oy+radius*x/len;
        const endX=ox+radius*x/len,endY=oy-radius*y/len;
        svg+=`<path d="M ${startX} ${startY} A ${radius} ${radius} 0 0 0 ${endX} ${endY}" fill="none" stroke="${rust}" stroke-width="2"/>`;
      }
      svg+=arrow(x,y,turns?rust:green,3);
      svg+=label(210,222,`${coords(a,b)}　·　乘 i 共 ${turns} 次　·　${coords(x,y)}`);
      ui.draw(svg,'0 0 420 239');
      if(a===0&&b===0) ui.status('起点在原点，乘 i 后仍在原点。');
      else if(!turns) ui.status('先选一个起点，再试一次乘 i。');
      else ui.status(`从 ${coords(y,-x)} 到 ${coords(x,y)}，向量逆时针转过直角。${turns%4===2?'此时的位置是起点的相反数。':turns%4===0?'一整圈后回到了起点。':''}`);
    }
    ui.range('起点实部',-2,2,a,value=>{ a=value;turns=0;draw(); });
    ui.range('起点虚部',-2,2,b,value=>{ b=value;turns=0;draw(); });
    ui.button('乘一次 i',()=>{ turns++;draw(); });
    draw();
  });
})();

window.MathTrials.mount('try-division-groups', ui => {
    const green = '#176956', ink = '#29483e', rust = '#9a492f';
    const guide = '#91a99e', pale = '#d3e7dc', warm = '#f3dfcc', paper = '#fffdf7';
    let total = 12;
    let divisor = 3;
    let sharing = false;

    const packButton = ui.button('固定每组个数', () => { sharing = false; draw(); });
    const shareButton = ui.button('固定组数，平均分', () => { sharing = true; draw(); });
    ui.range('总个数', 0, 18, total, value => { total = value; draw(); });
    const divisorField = ui.range('每组的个数', 1, 6, divisor, value => { divisor = value; draw(); });
    const divisorLabel = divisorField.closest('label').querySelector('span');

    function label(x, y, message, color = ink, size = 16, anchor = 'start') {
      return `<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}" font-size="${size}" font-family="system-ui,sans-serif">${message}</text>`;
    }

    function draw() {
      packButton.setAttribute('aria-pressed', String(!sharing));
      shareButton.setAttribute('aria-pressed', String(sharing));
      divisorLabel.textContent = sharing ? '平均分给几组' : '每组的个数';

      const quotient = Math.floor(total / divisor);
      const remainder = total % divisor;
      const groups = sharing ? divisor : quotient;
      const perGroup = sharing ? quotient : divisor;
      const gap = 12;
      const groupWidth = Math.max(34, 14 + perGroup * gap);
      const perRow = Math.max(1, Math.floor(330 / (groupWidth + 7)));
      const rows = Math.max(1, Math.ceil(groups / perRow));
      const parts = [label(10, 24, sharing ? `平均分给 ${divisor} 组` : `每组装 ${divisor} 个`)];
      for (let group = 0; group < groups; group++) {
        const x = 10 + (group % perRow) * (groupWidth + 7);
        const y = 37 + Math.floor(group / perRow) * 32;
        parts.push(`<rect x="${x}" y="${y}" width="${groupWidth}" height="26" rx="5" fill="${paper}" stroke="${green}" stroke-width="1.5"/>`);
        if (!perGroup) parts.push(label(x + groupWidth / 2, y + 18, '空', ink, 14, 'middle'));
        for (let dot = 0; dot < perGroup; dot++) {
          const cx = x + (groupWidth - (perGroup - 1) * gap) / 2 + dot * gap;
          parts.push(`<circle cx="${cx}" cy="${y + 13}" r="4.4" fill="${pale}" stroke="${green}" stroke-width="1.5"/>`);
        }
      }
      if (!groups) parts.push(label(10, 55, '还没有装满一组。', ink, 15));
      const tray = 49 + rows * 32;
      parts.push(label(10, tray + 5, `还余 ${remainder} 个`, rust));
      for (let position = 0; position < divisor; position++) {
        const full = position < remainder;
        parts.push(`<circle cx="${115 + position * 20}" cy="${tray}" r="6.3" fill="${full ? warm : paper}" stroke="${full ? rust : guide}" stroke-width="1.5"${full ? '' : ' stroke-dasharray="3 2"'}/>`);
      }
      ui.draw(parts.join(''), `0 0 340 ${tray + 20}`);
      const record = sharing ? `分给 ${divisor} 组，每组 ${quotient} 个` : `每组 ${divisor} 个，能装满 ${quotient} 组`;
      const why = !remainder ? '恰好分完。' :
        sharing ? `还差 ${divisor - remainder} 个才能再给每组分一个。` : `还差 ${divisor - remainder} 个才能再装满一组。`;
      ui.status(`${record}，余 ${remainder} 个。${why} ${total} = ${perGroup} × ${groups} + ${remainder}。`);
    }
    draw();
  });

window.MathTrials.mount('try-place-exchange', ui => {
  let hundreds = 0, tens = 0, ones = 9;
  const ink = '#29483e', teal = '#176956', clay = '#9a492f';

  function column(left, count, title, size) {
    const center = left + 54;
    let marks = `<text x="${center}" y="28" text-anchor="middle" fill="${ink}" font-size="19">${title}</text>`;
    // Keep an exact count even when many loose pieces have been left unpacked.
    const visible = Math.min(count, 10);
    for (let i = 0; i < visible; i++) {
      const x = left + 18 + (i % 5) * 18;
      const y = 55 + Math.floor(i / 5) * 23;
      if (size === 1) {
        marks += `<circle cx="${x}" cy="${y}" r="5" fill="${clay}"/>`;
      } else if (size === 10) {
        marks += `<rect x="${x - 7}" y="${y - 5}" width="14" height="10" rx="2" fill="#d3e7dc" stroke="${teal}" stroke-width="1.5"/>`;
      } else {
        marks += `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" rx="2" fill="#f3dfcc" stroke="${ink}" stroke-width="1.5"/>`
          + `<path d="M${x-7} ${y}h14 M${x} ${y-7}v14" stroke="${ink}"/>`;
      }
    }
    if (count > visible) {
      marks += `<text x="${center}" y="104" text-anchor="middle" fill="${ink}" font-size="14">另有 ${count - visible}</text>`;
    }
    return marks + `<text x="${center}" y="131" text-anchor="middle" fill="${ink}" font-size="21">${count}</text>`;
  }

  function draw(explanation) {
    const total = 100 * hundreds + 10 * tens + ones;
    const grid = '<path d="M8 37H332 M116 7V139 M224 7V139 M8 140H332" fill="none" stroke="#b5c7bd"/>';
    ui.draw(grid + column(8, hundreds, '百', 100) + column(116, tens, '十', 10) + column(224, ones, '个', 1)
      + `<text x="170" y="169" text-anchor="middle" font-size="20" font-weight="600" fill="${ink}">总数 ${total}</text>`, '0 0 340 185');
    packTen.disabled = ones < 10;
    packHundred.disabled = tens < 10;
    ui.status(`${explanation}现在有 ${hundreds} 个百、${tens} 个十、${ones} 个一，总数是 ${total}。`);
  }

  ui.button('添一个一', () => { ones++; draw('添了一颗。'); });
  const packTen = ui.button('十个一换一个十', () => {
    ones -= 10;
    tens++;
    draw('把十颗装成一盒。');
  });
  const packHundred = ui.button('十个十换一个百', () => {
    tens -= 10;
    hundreds++;
    draw('把十盒装成一箱。');
  });
  function start(n) {
    hundreds = 0;
    tens = n === 99 ? 9 : 0;
    ones = 9;
    draw('');
  }
  ui.button('从 9 开始', () => start(9));
  ui.button('从 99 开始', () => start(99));
  draw('');
});

window.MathTrials.mount('try-density', ui => {
  function show(n) {
    const left = 31, right = 39;
    const x = value => 36 + (value - 0.25) * 1900;
    const ticks = [];
    const first = Math.floor(left * n / 100) + 1;
    let hits = 0;
    for (let k = Math.ceil(0.25 * n); k <= Math.floor(0.45 * n); k++) {
      const pos = x(k / n);
      const inside = left * n < 100 * k && 100 * k < right * n;
      if (inside) hits++;
      ticks.push('<path d="M'+pos+' 69v12" stroke="#536b61"/>');
      if (inside) ticks.push('<circle cx="'+pos+'" cy="75" r="4.5" fill="#176956"/>');
      if (k === first) ticks.push('<text x="'+pos+'" y="101" text-anchor="middle" fill="#254839">'+k+'/'+n+'</text>');
    }
    ui.draw('<rect x="150" y="25" width="152" height="67" fill="#e5efe8"/><path d="M150 25v67M302 25v67" stroke="#46745f" stroke-dasharray="3 3"/><path d="M36 75h380" stroke="#537766"/><g text-anchor="middle" fill="#234c3d"><text x="150" y="19">0.31</text><text x="302" y="19">0.39</text></g>'+ticks.join(''), '0 0 440 117');
    const result = hits ? '有 '+hits+' 个刻度落在开区间内。' : '没有刻度落在开区间内。';
    ui.status(result+' 左端右边的第一个刻度是 '+first+'/'+n+'。'+(n*8>100?'格宽 1/'+n+' 小于区间宽度 0.08，至少一个必能落入。':'格宽仍大于区间宽度，是否落入要看刻度的位置。'));
  }
  ui.range('把一个单位等分成几份', 5, 32, 10, show);
  show(10);
});
