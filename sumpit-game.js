/* Adapter overlay mini game Menyumpit. Game lengkapnya ada di sumpit-game.html (dimuat di iframe hanya saat dibuka,
   sehingga pelacak wajah & kamera tidak membebani museum). Menutup dialog mengosongkan iframe = kamera ikut mati. */
(() => {
  const css = document.createElement('style');
  css.textContent = '#sumpit-game{position:fixed;inset:0;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#1b120c;overflow:hidden;overscroll-behavior:none}'
    + '#sumpit-game::backdrop{background:#1b120c}#sumpit-game iframe{display:block;width:100%;height:100%;border:0}'
    + '#sumpit-game .sp-close{position:absolute;z-index:2;right:max(14px,env(safe-area-inset-right));top:max(14px,env(safe-area-inset-top));width:44px;height:44px;border:1px solid #e3b341;border-radius:50%;background:#1b120ced;color:#fff5dc;font-size:24px;line-height:1;cursor:pointer}'
    + '#sumpit-game .sp-close:focus-visible{outline:3px solid #fff5dc;outline-offset:3px}';
  document.head.append(css);
  const dialog = document.createElement('dialog');
  dialog.id = 'sumpit-game';
  dialog.setAttribute('aria-label', 'Menyumpit');
  dialog.innerHTML = '<iframe title="Mini game Menyumpit" allow="camera" src="about:blank"></iframe><button class="sp-close" aria-label="Tutup game dan kembali ke museum">×</button>';
  document.body.append(dialog);
  const frame = dialog.querySelector('iframe');
  let trigger, previousOpen, previousOverflow, savedVolume = null;
  const close = () => dialog.close();
  dialog.querySelector('button').onclick = close;
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  ['keydown', 'keyup', 'pointerdown', 'pointerup', 'click'].forEach(type => dialog.addEventListener(type, e => e.stopPropagation()));
  window.addEventListener('message', e => {
    if (e.source !== frame.contentWindow || e.origin !== location.origin || !dialog.open) return;
    if (e.data?.type === 'sumpit:close') close();
  });
  dialog.addEventListener('close', () => {
    frame.src = 'about:blank';   // melepas kamera, pelacak wajah, dan putaran animasi
    if (typeof open !== 'undefined') open = previousOpen;
    if (savedVolume !== null && typeof bgm !== 'undefined') bgm.volume = savedVolume;
    savedVolume = null;
    document.body.style.overflow = previousOverflow;
    trigger?.focus({ preventScroll: true });
  });
  window.openSumpitGame = () => {
    if (dialog.open) return;
    if (typeof closeCard === 'function') closeCard();
    if (typeof closeDlg === 'function') closeDlg();
    trigger = document.activeElement;
    previousOpen = typeof open !== 'undefined' ? open : false;
    previousOverflow = document.body.style.overflow;
    if (typeof open !== 'undefined') open = true;
    if (typeof keys !== 'undefined') for (const k in keys) keys[k] = 0;
    if (typeof bgm !== 'undefined') { savedVolume = bgm.volume; bgm.volume = Math.min(bgm.volume, .15); }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    document.body.style.overflow = 'hidden';
    frame.src = 'sumpit-game.html';
    dialog.showModal();
    frame.focus();
  };
})();
