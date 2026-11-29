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
