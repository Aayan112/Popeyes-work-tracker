(function(){var t=null;try{t=localStorage.getItem('bambi-theme')}catch(e){}if(t!=='light'&&t!=='dark'){t=(window.matchMedia&&matchMedia('(prefers-color-scheme:dark)').matches)?'dark':'light'}document.documentElement.setAttribute('data-theme',t)})();;
document.documentElement.classList.add('skl');setTimeout(function(){document.documentElement.classList.remove('skl')},3000)
try{var d=localStorage.getItem('wt-top');if(/^(spot|ticket|count|3d)$/.test(d))document.documentElement.setAttribute('data-top',d)}catch(e){}
