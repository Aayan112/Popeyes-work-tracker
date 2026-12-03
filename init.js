(function(){var t=null;try{t=localStorage.getItem('bambi-theme')}catch(e){}if(t!=='light'&&t!=='dark'){t=(window.matchMedia&&matchMedia('(prefers-color-scheme:dark)').matches)?'dark':'light'}document.documentElement.setAttribute('data-theme',t)})();;
document.documentElement.classList.add('skl');setTimeout(function(){document.documentElement.classList.remove('skl')},3000)
