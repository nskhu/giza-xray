import { h } from './dom.js';

export function createExplorerPanel({ on, layers, layerList, slider, inputs, setLayer }) {
  const { presets } = on;
  const select = (label, items, change) =>
    h(
      'select',
      { class: 'picker', 'aria-label': label, onchange: (e) => change(e.target.value) },
      Object.entries(items).map(([id, item]) => h('option', { value: id }, item.label)),
    );

  const range = h('div');
  const tracks = h('input', {
    type: 'checkbox',
    checked: true,
    onchange: () => {
      on.showTracks(tracks.checked);
      preset.value = 'custom';
    },
  });
  function setTracks(show) {
    tracks.checked = show;
    on.showTracks(show);
  }
  function slice(mode) {
    section.value = mode;
    const { min, max, value = 0 } = on.cuts[mode];
    range.replaceChildren();
    if (min !== undefined)
      range.append(
        slider(
          'offset',
          'Cut position',
          { min, max, step: 0.1, value },
          (v) => on.slice(mode, v),
          (v) => v.toFixed(1) + ' m',
        ),
      );
    on.slice(mode, value);
  }
  const section = select('Section plane', on.cuts, (mode) => {
    if (!presets) return slice(mode);
    if (mode === 'underground') apply('below');
    else {
      if (preset.value === 'below') apply('overview');
      slice(mode);
    }
  });
  if (!presets) {
    return {
      controls: h('div', { class: 'explore' }, h('label', {}, 'Section plane', section), range),
      reveal(poi) {
        if (!on.includes(poi.pos)) slice('whole');
      },
    };
  }
  const preset = select('Evidence view', presets, apply);
  preset.prepend(h('option', { value: 'custom', selected: true, disabled: true }, 'Custom layers'));
  for (const [id, { layers: shown }] of Object.entries(presets)) {
    if (layers.every((l, i) => inputs[i].checked === (shown ? shown.includes(l.id) : l.defaultOn))) {
      preset.value = id;
      if (id === 'below') slice('underground');
      setTracks(id !== 'sections');
      break;
    }
  }
  const explode = slider(
    'separate',
    'Separate repairs',
    { min: 0, max: 100, step: 1, value: 0 },
    (v) => {
      if (v > 0 && preset.value !== 'repairs') apply('repairs', false);
      on.separate(v / 100);
    },
    (v) => v + '%',
  );
  function apply(id, reset = true) {
    const shown = presets[id].layers;
    preset.value = id;
    setTracks(id !== 'sections');
    layers.forEach((layer, i) => setLayer(i, shown ? shown.includes(layer.id) : layer.defaultOn));
    if (reset) {
      explode.querySelector('input').value = 0;
      explode.querySelector('output').textContent = '0%';
      on.separate(0);
    }
    slice(id === 'below' ? 'underground' : 'whole');
    on.goto(null);
  }
  layerList.addEventListener('change', () => {
    preset.value = 'custom';
  });
  const legend = h(
    'p',
    { class: 'key' },
    'Solid rims mark sections. Dashes trace estimates. Pink marks an uncertain seismic target.',
  );
  return {
    controls: h(
      'div',
      { class: 'explore' },
      h('label', {}, 'Evidence view', preset),
      h('label', {}, 'Section plane', section),
      range,
      explode,
      h('label', {}, tracks, ' Show estimated paths'),
      legend,
    ),
    reveal(poi, layerChanged) {
      if (layerChanged) preset.value = 'custom';
      if (poi.id === 'paw-bore' && !tracks.checked) {
        setTracks(true);
        preset.value = 'custom';
      }
      if (poi.layer === 'face' || poi.layer === 'head') {
        layers.forEach((l, i) => {
          if ((l.id === 'face' || l.id === 'head') && !inputs[i].checked) {
            setLayer(i, true);
            preset.value = 'custom';
          }
        });
      }

      if (!on.includes(poi.pos) || (section.value === 'underground' && poi.id === 'rear-passage')) slice('whole');
    },
  };
}

export function inspect(element, point, close) {
  element.hidden = !point;
  element.replaceChildren();
  if (!point) return;
  element.append(
    h('button', { type: 'button', class: 'dismiss', 'aria-label': 'Return to overview', onclick: close }, '×'),
    h('strong', {}, point.name),
    h('div', { class: 'confidence' }, point.confidence),
    h('p', {}, point.note),
    point.citation ? h('p', { class: 'key' }, point.citation) : '',
    h('a', { href: point.source, target: '_blank', rel: 'noopener noreferrer' }, 'View source ↗'),
  );
}
