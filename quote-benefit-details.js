const previewPointer = matchMedia('(hover: hover) and (pointer: fine)');
const triggerSelector = '[data-quote-detail]';
let current;
let closeTimer;

function positionDetail() {
  if (!current) return;
  const { trigger, panel } = current;
  if (!trigger.isConnected) {
    closeDetail();
    return;
  }
  const anchor = trigger.getBoundingClientRect();
  const scroller = trigger.closest('.promo-cart-summary').getBoundingClientRect();
  if (anchor.bottom <= scroller.top || anchor.top >= scroller.bottom) {
    closeDetail();
    return;
  }
  const { offsetWidth: width, offsetHeight: height } = panel;
  const below = anchor.bottom + 4;
  const above = anchor.top - height - 4;
  panel.style.left = Math.max(8, Math.min(innerWidth - width - 8, anchor.right - width)) + 'px';
  panel.style.top = Math.max(8, Math.min(innerHeight - height - 8,
    below + height <= innerHeight - 8 ? below : above)) + 'px';
}

function closeDetail(restoreFocus = false) {
  clearTimeout(closeTimer);
  if (!current) return;
  const { trigger, panel } = current;
  current = null;
  if (panel.matches(':popover-open')) panel.hidePopover();
  trigger.setAttribute('aria-expanded', 'false');
  trigger.textContent = '+';
  if (restoreFocus && trigger.isConnected) trigger.focus({ preventScroll: true });
}

function openDetail(trigger, pinned) {
  clearTimeout(closeTimer);
  if (current?.trigger === trigger) {
    if (pinned) current.pinned = true;
    return;
  }
  closeDetail();
  const panel = trigger.nextElementSibling;
  panel.showPopover();
  current = { trigger, panel, pinned };
  trigger.setAttribute('aria-expanded', 'true');
  trigger.textContent = '−';
  positionDetail();
}

document.addEventListener('pointerover', event => {
  if (!previewPointer.matches || event.pointerType === 'touch') return;
  if (current?.panel.contains(event.target)) clearTimeout(closeTimer);
  const trigger = event.target.closest(triggerSelector);
  if (trigger && !current?.pinned) openDetail(trigger, false);
});

document.addEventListener('pointerout', event => {
  if (!current || current.pinned || !previewPointer.matches) return;
  const { trigger, panel } = current;
  const belongs = node => node instanceof Node && (trigger.contains(node) || panel.contains(node));
  if (belongs(event.target) && !belongs(event.relatedTarget)) {
    clearTimeout(closeTimer);
    closeTimer = setTimeout(closeDetail, 160);
  }
});

document.addEventListener('click', event => {
  const trigger = event.target.closest(triggerSelector);
  if (trigger) {
    if (current?.trigger === trigger && current.pinned) closeDetail();
    else openDetail(trigger, true);
    return;
  }
  if (current && !current.panel.contains(event.target)) closeDetail();
}, true);

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && current) closeDetail(current.pinned);
});
window.addEventListener('resize', positionDetail);
window.addEventListener('scroll', positionDetail, { capture: true, passive: true });
