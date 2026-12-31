// Shared, native button primitive. Consumers use the returned update method.
export function createButton({ label, disabled = false, onActivate }) {
  const element = document.createElement('button');
  element.className = 'ds-button';
  element.type = 'button';
  element.textContent = label;
  element.disabled = disabled;
  element.addEventListener('click', onActivate);
  return {
    element,
    update(next) {
      if ('label' in next) element.textContent = next.label;
      if ('disabled' in next) element.disabled = next.disabled;
    },
  };
}
