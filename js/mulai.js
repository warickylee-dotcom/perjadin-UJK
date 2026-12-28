/* mulai.js · demo.js hanya dimuat bila GAS_URL kosong */
if (DEMO && !window.DemoServer) { var sd = document.createElement('script'); sd.src = 'js/demo.js?v=' + VERSI; sd.onload = mulaiApp; document.head.appendChild(sd); } else mulaiApp();
if (!DEMO) setTimeout(pasangHuruf, 4000);
