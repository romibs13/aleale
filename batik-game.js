/* Adapter overlay mini game Membatik. Game lengkapnya ada di batik-game.html, dimuat di iframe hanya saat dibuka,
   sehingga kanvas, tekstur, dan logika membatik tidak membebani museum. Menutup dialog mengosongkan iframe. */
(() => {
  const css = document.createElement('style');
  css.textContent = '#batik-game{position:fixed;inset:0;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#092623;overflow:hidden;overscroll-behavior:none}'
    + '#batik-game::backdrop{background:#092623}#batik-game iframe{display:block;width:100%;height:100%;border:0}'
    + '#batik-game .bt-close{position:absolute;z-index:2;right:max(14px,env(safe-area-inset-right));top:max(14px,env(safe-area-inset-top));width:44px;height:44px;border:1px solid #e6b44c;border-radius:50%;background:#092623ed;color:#fff5dc;font-size:24px;line-height:1;cursor:pointer;touch-action:manipulation}'
    + '#batik-game .bt-close:focus-visible{outline:3px solid #fff5dc;outline-offset:3px}'
    + '#dplay,#cplay{border-radius:999px!important;background:#e6b44c!important;color:#092623!important;border:1px solid #e6b44c!important}';
  document.head.append(css);
  const dialog = document.createElement('dialog');
  dialog.id = 'batik-game';
  dialog.setAttribute('aria-label', 'Membatik Pucuk Rebung');
  dialog.innerHTML = '<iframe title="Mini game Membatik Pucuk Rebung" src="about:blank"></iframe><button class="bt-close" aria-label="Tutup game dan kembali ke museum">×</button>';
  document.body.append(dialog);
  const frame = dialog.querySelector('iframe');
  let trigger, previousOpen, previousOverflow, savedVolume = null;
  const close = () => dialog.close();
  dialog.querySelector('button').onclick = close;
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  ['keydown', 'keyup', 'pointerdown', 'pointerup', 'click'].forEach(type => dialog.addEventListener(type, e => e.stopPropagation()));
  window.addEventListener('message', e => {
    if (e.source !== frame.contentWindow || e.origin !== location.origin || !dialog.open) return;
    if (e.data?.type === 'batik:close') close();
  });
  dialog.addEventListener('close', () => {
    frame.src = 'about:blank';
    if (typeof open !== 'undefined') open = previousOpen;
    if (savedVolume !== null && typeof bgm !== 'undefined') bgm.volume = savedVolume;
    savedVolume = null;
    document.body.style.overflow = previousOverflow;
    trigger?.focus({ preventScroll: true });
  });
  window.openBatikGame = () => {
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
    frame.src = 'batik-game.html';
    dialog.showModal();
    frame.focus();
  };
})();
