const section=document.querySelector('#signal-summary');
if(section){
  const lifetime=new AbortController();
  const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.dataset.visible='true';observer.unobserve(entry.target)}},{threshold:.12});
  section.querySelectorAll('[data-summary-reveal]').forEach(item=>observer.observe(item));
  window.addEventListener('portfolio:routewillchange',()=>{observer.disconnect();lifetime.abort()},{once:true,signal:lifetime.signal});
}
