import { createButton } from './button.mjs';
import { saveAddress } from './save.mjs';

const status = document.querySelector('#save-status');
const button = createButton({
  label: 'Save address',
  async onActivate() {
    try {
      await saveAddress();
      status.textContent = 'Address saved.';
    } catch {
      status.textContent = 'Address was not saved. Try again.';
    }
  },
});
document.querySelector('#actions').append(button.element);
