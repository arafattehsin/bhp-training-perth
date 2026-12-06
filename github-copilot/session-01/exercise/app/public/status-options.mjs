export function statusOptions() {
  const fieldset = document.createElement('fieldset');
  fieldset.className = 'status-options';
  const legend = document.createElement('legend');
  legend.className = 'sr-only';
  legend.textContent = 'Status';
  fieldset.append(legend);

  for (const [value, title] of [['', 'All'], ['open', 'Open'], ['in-progress', 'In progress'], ['closed', 'Closed']]) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'status';
    input.value = value;
    input.defaultChecked = value === '';
    const text = document.createElement('span');
    text.textContent = title;
    label.append(input, text);
    fieldset.append(label);
  }
  return fieldset;
}
