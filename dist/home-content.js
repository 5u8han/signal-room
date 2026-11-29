const items=[...document.querySelectorAll('[data-enter]')];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let observer=null;
function clear(){observer?.disconnect();observer=null;document.documentElement.classList.remove('has-home-entrances');items.forEach(item=>item.classList.add('is-entered'))}
function start(){
  const motion=document.documentElement.dataset.motion!=='off'&&!reduce.matches;
  if(!motion||!('IntersectionObserver'in window)){clear();return}
  items.forEach(item=>item.classList.remove('is-entered'));
  document.documentElement.classList.add('has-home-entrances');
  observer?.disconnect();
  observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;entry.target.classList.add('is-entered');observer?.unobserve(entry.target)}),{threshold:.12,rootMargin:'0px 0px -7% 0px'});
  items.forEach(item=>observer.observe(item));
}
start();
window.addEventListener('portfolio:motionchange',start);
reduce.addEventListener('change',start);
