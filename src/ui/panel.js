import { SLIDERS } from '../config.js';
import { h } from './dom.js';
import { createExplorerPanel, inspect } from './explorer.js';

/**
 * Builds the control panel. All state changes are reported through callbacks;
 * the panel never touches the scene directly.
 *
 * @param {HTMLElement} root
 * @param {{
 *   pyramid: import('../pyramids/types.js').PyramidModule,
 *   pyramids: { id: string, name: string }[],
 *   layers: { id: string, name: string, color: string }[],
 *   pois: import('../pyramids/types.js').PyramidModel['pois'],
 *   settings: ReturnType<typeof import('../settings.js').loadSettings>,
 *   explorer?: ReturnType<NonNullable<import('../pyramids/types.js').PyramidModule['createExplorer']>>,
 *   on: {
 *     pyramid: (id: string) => void,
 *     phase: (id: string) => void,
 *     layer: (id: string, visible: boolean) => void,
 *     goto: (id: string | null) => void,
 *     glow: (value: number) => void,
 *     weight: (value: number) => void,
 *     autoRotate: (on: boolean) => void,
 *     labels: (on: boolean) => void,
 *   },
 * }} options
 */
export function createPanel(root, { pyramid, pyramids, layers, pois, settings, on, explorer: tools }) {
  const toggle = (label, checked, onChange, color = 'var(--accent)') =>
    h(
      'label',
      { class: 'switch', vars: { '--c': color } },
      h('input', { type: 'checkbox', role: 'switch', checked, onchange: (e) => onChange(e.target.checked) }),
      h('span', { class: 'track', 'aria-hidden': 'true' }),
      h('span', { class: 'name' }, label),
    );

  const slider = (id, label, { min, max, step, value }, onInput, format) => {
    const out = h('output', { for: id }, format(value));
    const input = h('input', {
      id,
      type: 'range',
      min,
      max,
      step,
      value,
      oninput: (e) => {
        const v = Number(e.target.value);
        out.textContent = format(v);
        onInput(v);
      },
    });
    return h('div', { class: 'slider' }, h('label', { for: id }, h('span', {}, label), out), input);
  };

  const section = (title, ...body) => h('section', { class: 'group' }, h('h2', {}, title), ...body);

  const layerList = h(
    'ul',
    { class: 'list' },
    layers.map((l) =>
      h(
        'li',
        {},
        toggle(l.name, settings.layers[l.id] !== false, (v) => on.layer(l.id, v), l.color),
      ),
    ),
  );

  const picker = h(
    'select',
    { id: 'pyramid-select', class: 'picker', 'aria-label': 'Monument', onchange: (e) => on.pyramid(e.target.value) },
    pyramids.map((q) => h('option', { value: q.id, selected: q.id === pyramid.id }, q.name)),
  );

  const phases = pyramid.phaseIds ?? [];
  const phasePicker =
    phases.length &&
    h(
      'select',
      {
        class: 'picker',
        'aria-label': 'Historical state',
        onchange: (event) => on.phase(event.target.value),
      },
      phases.map((id) =>
        h('option', { value: id, selected: settings.layers[id] }, pyramid.layers.find((layer) => layer.id === id).name),
      ),
    );
  const inputs = Array.from(layerList.querySelectorAll('input'));
  function setLayer(index, checked) {
    if (inputs[index].checked === checked) return;
    inputs[index].checked = checked;
    on.layer(layers[index].id, checked);
  }
  const explorer = tools
    ? createExplorerPanel({ on: { ...tools, goto: on.goto }, layers, layerList, slider, inputs, setLayer })
    : null;
  const inspector = h('aside', { class: 'inspector', hidden: true, 'aria-live': 'polite' });
  document.body.append(inspector);
  const placeList = h(
    'ul',
    { class: 'list' },
    h('li', {}, h('button', { class: 'place home', type: 'button', onclick: () => on.goto(null) }, 'Overview')),
    pois.map((p) =>
      h(
        'li',
        {},
        h('button', { class: 'place', type: 'button', 'data-poi': p.id, onclick: () => on.goto(p.id) }, p.name),
      ),
    ),
  );

  const display = section(
    'Display',
    slider('glow', 'Glow', { ...SLIDERS.glow, value: settings.glow }, on.glow, (v) => v.toFixed(2)),
    slider('weight', 'Line weight', { ...SLIDERS.weight, value: settings.weight }, on.weight, (v) => v.toFixed(2)),
    h(
      'ul',
      { class: 'list' },
      h('li', {}, toggle('Auto-rotate', settings.autoRotate, on.autoRotate)),
      h('li', {}, toggle('Labels', settings.labels, on.labels)),
    ),
  );

  const collapse = h(
    'button',
    {
      class: 'collapse',
      type: 'button',
      'aria-expanded': 'true',
      'aria-controls': 'panel-body',
      onclick: () => {
        const open = root.classList.toggle('collapsed') === false;
        collapse.setAttribute('aria-expanded', String(open));
      },
    },
    h('span', { class: 'sr' }, 'Toggle controls'),
  );

  root.append(
    h(
      'header',
      {},
      h('h1', {}, pyramid.name),
      h('p', { class: 'sub' }, pyramid.subtitle),
      h(
        'a',
        { class: 'source', href: 'https://github.com/nskhu/giza-xray', target: '_blank', rel: 'noopener noreferrer' },
        'Source on GitHub',
      ),
      collapse,
    ),
    h(
      'div',
      { id: 'panel-body', class: 'body' },
      pyramids.length > 1 && section('Monument', picker),
      phasePicker ? section('Historical state', phasePicker) : null,
      explorer?.controls,
      section('Layers', layerList),
      section('Go to', placeList),
      display,
    ),
  );

  // Start collapsed on narrow screens, but only the first time: a panel rebuilt for another pyramid keeps the
  // state the visitor left it in, instead of hiding the menu they just used.
  if (!root.dataset.ready) {
    root.dataset.ready = 'true';
    if (matchMedia('(max-width: 640px)').matches) root.classList.add('collapsed');
  }
  collapse.setAttribute('aria-expanded', String(!root.classList.contains('collapsed')));

  return {
    reveal(poi) {
      const index = layers.findIndex((l) => l.id === poi.layer);
      const layerChanged = !settings.layers[poi.layer];
      if (phases.includes(poi.layer)) {
        phasePicker.value = poi.layer;
        on.phase(poi.layer);
      } else setLayer(index, true);
      explorer?.reveal(poi, layerChanged);
      if (matchMedia('(max-width: 640px)').matches) {
        root.classList.add('collapsed');
        collapse.setAttribute('aria-expanded', 'false');
      }
    },
    destroy() {
      inspector.remove();
      root.replaceChildren();
    },
    /** Mark the current place in the list (null for overview). */
    setCurrent(id) {
      inspect(
        inspector,
        pois.find((p) => p.id === id),
        () => on.goto(null),
      );
      for (const b of root.querySelectorAll('.place')) {
        const current = id ? b.dataset.poi === id : b.classList.contains('home');
        if (current) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
      }
    },
  };
}
