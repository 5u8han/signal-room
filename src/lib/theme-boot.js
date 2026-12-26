/* Resolve the browser-local theme, and whether the system asks for reduced motion, before styles paint. No network or account state. */
(()=>{
  let preference='system';
  try{const stored=localStorage.getItem('sub-theme'),saved=stored==='dusk'?'evening':stored;if(['dark','light','evening'].includes(saved))preference=saved}catch{}
  const theme=preference==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'evening':'light'):preference;
  const root=document.documentElement;
  root.classList.add('js');
  root.dataset.theme=theme;
  root.dataset.themePreference=preference;
  root.dataset.preferredTheme=theme;
  root.style.colorScheme=theme==='light'?'light':'dark';
  try{localStorage.removeItem('portfolio-motion')}catch{}
  root.dataset.motion=matchMedia('(prefers-reduced-motion: reduce)').matches?'off':'on';
})();
