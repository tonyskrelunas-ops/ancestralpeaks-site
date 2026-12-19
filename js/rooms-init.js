/* rooms-init.js (12/19): on a room copy whose site.js loads with defer, the doors menu (/js/doors-menu.js) has to be in place before the
   site draws its menu, so the copy holds back the site's own start (data-noinit) and starts it here, after the menu. */
if (window.AP && document.documentElement.dataset.noinit && !window.__roomsInit) { window.__roomsInit = 1; AP.init(); }
