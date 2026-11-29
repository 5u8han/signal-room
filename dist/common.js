import {initializeAnalytics} from './analytics.js';
import {mountThemePicker} from './theme.js';
import {mountFloatingPlayer} from './floating-player.js';
const arrow='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>';
const x='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg>';
const pages=[['home','Home','index.html'],['work','Work','work.html'],['about','About','about.html']];
const page=document.body.dataset.page||'home';
const brand='<span class="brand-x" aria-hidden="true">✳</span>5u8han<span class="domain-dev">.dev</span>';
if(page==='home'){const main=document.querySelector('#main');for(const dialog of document.querySelectorAll('dialog.homelab-dialog'))main.append(dialog)}
document.querySelector('#site-header').innerHTML=`<a class="skip-link" href="#main">Skip to content</a><div class="container"><div class="main-header"><a class="wordmark" href="index.html" aria-label="Sub home">${brand}</a><nav class="desktop-nav" aria-label="Main">${pages.map(([id,label,url],i)=>`<a href="${url}"${id===page?' aria-current="page"':''}><span class="nav-index">0${i+1}</span>${label}</a>`).join('')}</nav><div class="header-actions"><button class="icon-btn search-trigger" id="command-trigger" aria-label="Search pages" aria-haspopup="dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></button><button class="icon-btn" id="motion-toggle" type="button" aria-label="Turn off decorative motion" aria-pressed="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m3 6 6 6-6 6m7-12 6 6-6 6m10-12v12"/></svg></button><button class="menu-button" id="menu-trigger" type="button" aria-haspopup="dialog">Menu <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 8h18M3 16h18"/></svg></button></div></div></div>`;
document.querySelector('#site-footer').innerHTML=`<div class="footer-base studio-footer"><div class="container"><div class="studio-footer-word display">THERE’S ALWAYS<br><span>ANOTHER LAYER.</span></div><div class="footer-main"><div><a class="wordmark" href="index.html">${brand}</a><p>Support engineering · Datacenter technology<br>Chicago, Illinois</p></div><nav class="footer-links" aria-label="Footer">${pages.map(([,label,url])=>`<a href="${url}">${label}</a>`).join('')}</nav></div><div class="studio-socials"><a href="mailto:info@5u8han.dev">info@5u8han.dev</a><a href="https://github.com/5u8han" rel="me">GitHub ↗</a><a href="https://www.linkedin.com/in/5u8han" rel="me">LinkedIn ↗</a><a href="https://twitter.com/5u8han" rel="me">Twitter / X ↗</a><button type="button" data-privacy-open>Privacy / analytics</button></div><div class="footer-meta"><span>© 2026 SUB / 5U8HAN.DEV</span><span>THE WIDE VIEW. THE FINE DETAIL.</span><span>Illustrated systems. Real experience.</span></div></div></div>`;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let preference=true;try{preference=localStorage.getItem('portfolio-motion')!=='off'}catch{}
const motionEnabled=()=>preference&&!reduce.matches;
function syncMotion(){const enabled=motionEnabled();document.documentElement.dataset.motion=enabled?'on':'off';const b=document.querySelector('#motion-toggle');b.setAttribute('aria-pressed',String(enabled));b.setAttribute('aria-label',reduce.matches?'Motion is off: system reduced motion is active':enabled?'Turn off decorative motion':'Turn on decorative motion');window.dispatchEvent(new CustomEvent('portfolio:motionchange',{detail:{enabled}}))}
document.querySelector('#motion-toggle').addEventListener('click',()=>{if(reduce.matches){toast('Motion follows your system’s reduced-motion preference.');return}preference=!preference;try{localStorage.setItem('portfolio-motion',preference?'on':'off')}catch{}syncMotion();toast(preference?'Motion on. You’re in control.':'A quieter view. Motion is off.')});reduce.addEventListener('change',syncMotion);
window.PortfolioLab={motionEnabled,toast};syncMotion();

const siteHeader=document.querySelector('#site-header');
let scrollFrame=0;
function syncHeader(){scrollFrame=0;siteHeader.classList.toggle('is-scrolled',scrollY>28)}
window.addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(syncHeader)},{passive:true});
syncHeader();

const menu=document.createElement('dialog');menu.className='menu-dialog';menu.setAttribute('aria-labelledby','menu-title');menu.innerHTML=`<div class="menu-content"><div class="menu-top"><h2 class="micro" id="menu-title">Choose your direction.</h2><button class="icon-btn" aria-label="Close menu">${x}</button></div><nav class="menu-links" aria-label="Expanded navigation">${pages.map(([,label,url],i)=>`<a href="${url}"><span>0${i+1}</span>${label}<span aria-hidden="true">↗</span></a>`).join('')}</nav><p class="menu-caption">From board-level detail to infrastructure-wide thinking. A broad practice across support, systems and hardware.</p><div class="menu-bottom"><span class="live-dot"></span>Sub / Chicago, IL / 5u8han.dev</div></div>`;document.body.append(menu);
let menuAnimation;
document.querySelector('#menu-trigger').addEventListener('click',()=>{menu.showModal();if(motionEnabled()&&window.gsap){menuAnimation=window.gsap.fromTo(menu.querySelectorAll('.menu-links a'),{y:22,opacity:.5},{y:0,opacity:1,duration:.45,stagger:.045,ease:'power3.out'})}});
menu.querySelector('button').addEventListener('click',()=>menu.close());menu.addEventListener('close',()=>{menuAnimation?.kill();menu.querySelectorAll('.menu-links a').forEach(a=>{a.style.removeProperty('transform');a.style.removeProperty('opacity')})});

const commands=[['Home','index.html','The illustrated homelab'],['Selected work','work.html','Experience across every layer'],['About Sub','about.html','History, skills, education'],['Experience','about.html#experience','Career timeline'],['Capabilities','about.html#capabilities','Nine technical areas'],['Education & credentials','about.html#education','Degree / CompTIA / ITIL'],['Email','mailto:info@5u8han.dev','Public address']];
const command=document.createElement('dialog');command.className='command-dialog';command.setAttribute('aria-label','Search pages');command.innerHTML=`<div class="command-heading"><label class="sr-only" for="command-search">Find a page</label><input id="command-search" placeholder="Find a page…" autocomplete="off"><button class="icon-btn" aria-label="Close page search">${x}</button></div><nav class="command-results" aria-label="Search results"></nav><p class="command-empty" hidden>No matching page. Try “work”, “about” or “skills”.</p><p class="command-note">Tab to explore · Enter to open · Esc to close · Ctrl / ⌘ K to search</p>`;document.body.append(command);
function filterCommands(){const q=command.querySelector('input').value.toLowerCase().trim();const matches=commands.filter(row=>row.join(' ').toLowerCase().includes(q));const list=command.querySelector('nav');list.replaceChildren();for(const [label,url,detail] of matches){const a=document.createElement('a');a.href=url;const name=document.createTextNode(label);const small=document.createElement('span');small.textContent=detail;a.append(name,small);list.append(a)}command.querySelector('.command-empty').hidden=matches.length>0}
filterCommands();function openSearch(){if(menu.open)menu.close();if(command.open)return;command.showModal();command.querySelector('input').focus()}
document.querySelector('#command-trigger').addEventListener('click',openSearch);command.querySelector('button').addEventListener('click',()=>command.close());command.querySelector('input').addEventListener('input',filterCommands);command.querySelector('input').addEventListener('keydown',event=>{if(event.key==='Enter'){const first=command.querySelector('nav a');if(first)first.click()}});
document.addEventListener('keydown',event=>{if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){event.preventDefault();openSearch()}});
for(const dialog of [menu,command])dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()});
let toastTimer;function toast(message){let el=document.querySelector('#global-toast');if(!el){el=document.createElement('p');el.id='global-toast';el.className='global-toast';el.setAttribute('role','status');document.body.append(el)}clearTimeout(toastTimer);el.textContent=message;el.hidden=false;toastTimer=setTimeout(()=>el.hidden=true,3500)}

const removeThemePicker=mountThemePicker(document.querySelector('.header-actions'));
mountFloatingPlayer();
window.addEventListener('pagehide',()=>{removeThemePicker()},{once:true});
window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()});

initializeAnalytics();

const routeFiles=new Map([['/','home'],['/index.html','home'],['/work.html','work'],['/about.html','about']]);
let routeSequence=0;
function routePath(url){return url.pathname==='/'?'/index.html':url.pathname}
function isPortfolioPage(url){return location.origin===url.origin&&routeFiles.has(url.pathname)}
function refreshHeaderPage(pageId){document.querySelectorAll('#site-header .desktop-nav a').forEach((link,index)=>{const active=pages[index]?.[0]===pageId;if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')})}
function updateMeta(source,target){
  document.title=source.title;
  const copyMeta=(selector,attribute='content')=>{const incoming=source.querySelector(selector),current=document.querySelector(selector);if(incoming&&current)current.setAttribute(attribute,incoming.getAttribute(attribute)||'')};
  copyMeta('meta[name="description"]');copyMeta('meta[name="robots"]');copyMeta('meta[property="og:title"]');copyMeta('meta[property="og:description"]');copyMeta('meta[property="og:url"]');
  const canonical=source.querySelector('link[rel="canonical"]'),existing=document.querySelector('link[rel="canonical"]');if(canonical&&existing)existing.href=canonical.href;
  for(const link of document.head.querySelectorAll('link[rel="stylesheet"]'))link.dataset.portfolioRouteStyle='true';
  const wanted=[...source.querySelectorAll('link[rel="stylesheet"]')].map(link=>new URL(link.getAttribute('href'),target).href);
  for(const link of document.head.querySelectorAll('link[data-portfolio-route-style]'))if(!wanted.includes(link.href))link.remove();
  for(const href of wanted)if(![...document.head.querySelectorAll('link[rel="stylesheet"]')].some(link=>link.href===href)){const link=document.createElement('link');link.rel='stylesheet';link.href=href;link.dataset.portfolioRouteStyle='true';document.head.append(link)}
}
async function navigate(url,{replace=false,pop=false}={}){
  const target=new URL(url,location.href);if(!isPortfolioPage(target))return;
  const destination=routePath(target),old=new URL(location.href);
  if(destination===routePath(old)&&target.search===old.search&&target.hash&&target.hash!==old.hash){document.getElementById(decodeURIComponent(target.hash.slice(1)))?.scrollIntoView({behavior:motionEnabled()?'smooth':'auto'});if(!pop)history.pushState({portfolio:true},'',target.href);return}
  const response=await fetch(target.href,{headers:{'X-Portfolio-Navigation':'1'}});if(!response.ok)throw new Error('The selected page could not be opened.');
  const source=new DOMParser().parseFromString(await response.text(),'text/html'),nextMain=source.querySelector('#main'),currentMain=document.querySelector('#main');if(!nextMain||!currentMain)throw new Error('The selected page is missing its main content.');
  window.dispatchEvent(new CustomEvent('portfolio:routewillchange',{detail:{from:location.pathname,to:destination}}));
  for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
  updateMeta(source,target);currentMain.className=nextMain.className;currentMain.replaceChildren(...[...nextMain.childNodes].map(node=>document.importNode(node,true)));
  for(const dialog of source.querySelectorAll('dialog.homelab-dialog'))currentMain.append(document.importNode(dialog,true));
  document.body.className=source.body.className;document.body.dataset.page=source.body.dataset.page||'home';
  if(source.body.dataset.home)document.body.dataset.home=source.body.dataset.home;else delete document.body.dataset.home;
  refreshHeaderPage(document.body.dataset.page);
  if(!pop){const method=replace?'replaceState':'pushState';history[method]({portfolio:true},'',target.href)}
  const pageId=routeFiles.get(destination);const version=++routeSequence;
  try{if(pageId==='home'){await import(`./homelab.js?route=${version}`);await import(`./home-summary.js?route=${version}`)}else if(pageId==='work')await import(`./work.js?route=${version}`);else if(pageId==='about')await import(`./profile-page.js?route=${version}`)}catch(error){console.error('Page setup failed; loading the page normally.',error);location.href=target.href;return}
  window.dispatchEvent(new CustomEvent('portfolio:routechange',{detail:{page:pageId,path:destination}}));
  if(target.hash){requestAnimationFrame(()=>document.getElementById(decodeURIComponent(target.hash.slice(1)))?.scrollIntoView({behavior:motionEnabled()?'smooth':'auto'}))}else window.scrollTo(0,0);
}
document.addEventListener('click',event=>{
  const link=event.target.closest('a[href]');if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.target||link.hasAttribute('download'))return;
  const target=new URL(link.href,location.href);if(!isPortfolioPage(target))return;
  if(target.pathname===location.pathname&&target.search===location.search){event.preventDefault();if(target.hash){if(target.hash!==location.hash){history.pushState({portfolio:true},'',target.href);requestAnimationFrame(()=>document.getElementById(decodeURIComponent(target.hash.slice(1)))?.scrollIntoView({behavior:motionEnabled()?'smooth':'auto'}))}}else if(location.hash)history.pushState({portfolio:true},'',target.href);else if(scrollY)window.scrollTo({top:0,behavior:motionEnabled()?'smooth':'auto'});return}
  event.preventDefault();navigate(target).catch(error=>{console.error(error);location.href=target.href});
});
window.addEventListener('popstate',()=>navigate(location.href,{pop:true}).catch(()=>location.reload()));
