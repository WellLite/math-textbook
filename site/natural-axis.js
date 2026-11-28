// Extend the axis by one equal length, keeping the previous ticks in place.
(() => {
  const figure = document.getElementById('demo-natural-axis');
  if (!figure || !figure.querySelector('img')) return;

  const panel = document.createElement('div');
  panel.className = 'math-demo natural-axis';
  panel.innerHTML = `
    <div class="natural-axis-scroll" role="region" aria-label="已接出的数轴，可左右滚动回看">
      <div class="natural-axis-track">
        <svg class="natural-axis-drawing" height="88" aria-hidden="true" focusable="false"></svg>
      </div>
    </div>
    <div class="natural-axis-actions">
      <button class="natural-axis-next" type="button">接一段</button>
      <button class="natural-axis-reset" type="button" disabled>从 0 重来</button>
    </div>
    <span class="natural-axis-status" role="status" aria-atomic="true">现在只有起点 0。</span>`;
  const scroll = panel.querySelector('.natural-axis-scroll');
  const track = panel.querySelector('.natural-axis-track');
  const drawing = panel.querySelector('svg');
  const next = panel.querySelector('.natural-axis-next');
  const reset = panel.querySelector('.natural-axis-reset');
  const status = panel.querySelector('.natural-axis-status');
  figure.prepend(panel);
  figure.classList.add('has-math-demo');

  const step = 66;
  const margin = 34;
  // Browsers cap the width of a scrollable element. Beyond this length the
  // scrollbar covers a longer distance, while the visible unit stays 66 px.
  const maxTrackWidth = 1000000;
  let end = 0;
  let width = 0;
  let length = 0;
  let trackWidth = 0;
  let drawnOffset = null;

  function svg(tag, attributes, label) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    if (label !== undefined) element.textContent = String(label);
    return element;
  }

  function draw(animate = false) {
    const available = trackWidth - width;
    const offset = available > 0 ? scroll.scrollLeft * (length - width) / available : 0;
    if (offset === drawnOffset || width <= 0) return;
    drawnOffset = offset;
    const first = Math.max(0, Math.ceil((offset - margin) / step) - 1);
    const last = Math.min(end, Math.floor((offset + width - margin) / step) + 1);
    const x = n => margin + n * step - offset;
    const layer = document.createDocumentFragment();
    const previousEnd = Math.min(last, end - 1);
    if (previousEnd > first) {
      layer.append(svg('line', {x1:x(first), x2:x(previousEnd), y1:34, y2:34, class:'natural-axis-line'}));
    }
    if (end > 0 && last === end) {
      layer.append(svg('line', {x1:x(end - 1), x2:x(end), y1:34, y2:34,
        class:'natural-axis-last' + (animate ? ' just-added' : ''), pathLength:1}));
    }
    for (let n = first; n <= last; n++) {
      layer.append(svg('circle', {cx:x(n), cy:34, r:n === end ? 5 : 3.5,
        class:n === end ? 'natural-axis-tip' : 'natural-axis-tick'}));
      layer.append(svg('text', {x:x(n), y:64, 'text-anchor':'middle'}, n));
    }
    drawing.replaceChildren(layer);
  }

  function layout(followEnd = false, animate = false) {
    width = scroll.clientWidth;
    if (!width) return;
    length = Math.max(width, 2 * margin + end * step);
    trackWidth = Math.min(length, maxTrackWidth);
    track.style.width = trackWidth + 'px';
    drawing.setAttribute('width', width);
    scroll.tabIndex = length > width ? 0 : -1;
    if (followEnd) scroll.scrollLeft = trackWidth - width;
    drawnOffset = null;
    draw(animate);
  }

  next.addEventListener('click', () => {
    const previous = end++;
    layout(true, true);
    reset.disabled = false;
    status.textContent = '从 ' + previous + ' 接出一段，现在到 ' + end + '。';
  });
  reset.addEventListener('click', () => {
    end = 0;
    layout(true);
    next.focus({preventScroll:true});
    reset.disabled = true;
    status.textContent = '已回到起点 0。';
  });
  scroll.addEventListener('scroll', () => draw(), {passive:true});
  // Keep the rightmost point in view on resize if the reader was there.
  const resize = () => layout(scroll.scrollLeft >= trackWidth - width - 1);
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(scroll);
  else window.addEventListener('resize', resize);
  layout();
})();
