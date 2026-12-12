const menuButtons = [
  '.topbar .nav button',
  '.topbar-tools > button[data-view]',
  '.promotion-fixed-menu .promo-tools > button',
  '.management-tabs > button',
  '.management-content .promotion-card-buttons > button',
  '.management-content .event-management-tabs > button',
  '.management-content .event-period-tabs > button',
  '.management-content .database-management-tabs > button',
  '.management-content .branch-management-tabs > button',
  '.report-tabs > button',
  '.monthly-menu > button',
  '.unified-report-menu > button',
].join(',');

const excluded = '.menu-button-label, [aria-hidden="true"], [data-cart-count], svg';

function wrapLabels(button) {
  const walker = document.createTreeWalker(button, NodeFilter.SHOW_TEXT);
  const labels = [];
  for (let text = walker.nextNode(); text; text = walker.nextNode()) {
    if (!text.data.trim() || text.parentElement.closest(excluded)) continue;
    labels.push(text);
  }
  for (const text of labels) {
    const label = document.createElement('span');
    label.className = 'menu-button-label';
    text.before(label);
    label.append(text);
  }
}

function collectMenus(node, buttons) {
  if (!(node instanceof Element)) return;
  if (node.matches(menuButtons)) buttons.add(node);
  node.querySelectorAll(menuButtons).forEach(button => buttons.add(button));
}

const app = document.querySelector('#app');
if (app) {
  app.querySelectorAll(menuButtons).forEach(wrapLabels);
  const observer = new MutationObserver(records => {
    const buttons = new Set();
    for (const record of records) {
      const button = record.target.closest?.(menuButtons);
      if (button && !record.target.closest(excluded)) buttons.add(button);
      record.addedNodes.forEach(node => collectMenus(node, buttons));
    }
    buttons.forEach(button => {
      if (button.isConnected) wrapLabels(button);
    });
  });
  observer.observe(app, { childList: true, subtree: true });
}

