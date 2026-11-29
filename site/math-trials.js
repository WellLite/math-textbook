// Each trial enhances one manuscript figure. Its original illustration remains available for print.
(() => {
  function mount(id, setup) {
    const figure = document.getElementById(id);
    if (!figure || !figure.querySelector('img') || figure.classList.contains('has-math-demo')) return;
    const panel = document.createElement('div');
    panel.className = 'math-demo math-trial';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.classList.add('trial-drawing');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', figure.querySelector('figcaption')?.textContent.trim() || '数学实验图');
    const controls = document.createElement('div');
    controls.className = 'trial-controls';
    const status = document.createElement('p');
    status.className = 'trial-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-atomic', 'true');
    panel.append(svg, controls, status);

    function button(label, onClick) {
      const item = document.createElement('button');
      item.type = 'button';
      item.textContent = label;
      item.addEventListener('click', onClick);
      controls.append(item);
      return item;
    }

    function range(labelText, min, max, initial, onInput, step = 1) {
      const label = document.createElement('label');
      label.className = 'trial-range';
      const title = document.createElement('span');
      title.textContent = labelText;
      const field = document.createElement('input');
      field.type = 'range';
      field.min = min;
      field.max = max;
      field.step = step;
      field.value = initial;
      const value = document.createElement('span');
      value.className = 'trial-value';
      value.setAttribute('aria-hidden', 'true');
      value.textContent = field.value;
      field.addEventListener('input', () => {
        value.textContent = field.value;
        onInput(Number(field.value));
      });
      label.append(title, value, field);
      controls.append(label);
      return field;
    }

    function draw(markup, viewBox = '0 0 420 160') {
      svg.setAttribute('viewBox', viewBox);
      svg.innerHTML = markup;
      for (const field of controls.querySelectorAll('.trial-range input')) {
        field.parentElement.querySelector('.trial-value').textContent = field.value;
      }
    }

    setup({svg, controls, button, range, draw, status(text) { status.textContent = text; }});
    figure.prepend(panel);
    figure.classList.add('has-math-demo');
  }
  window.MathTrials = {mount};
})();
