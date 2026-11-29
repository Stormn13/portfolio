// Runs before first paint so the saved phosphor theme / CRT FX never flash.
export const PREFS_BOOT_SCRIPT = `(function(){try{var d=document.documentElement,t=localStorage.getItem('os.theme'),c=localStorage.getItem('os.crt');if(t==='amber'||t==='green'||t==='mono')d.dataset.theme=t;if(c==='on'||c==='off')d.dataset.crt=c;}catch(e){}})();`;
