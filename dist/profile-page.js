const host=document.querySelector('#career-history');
function el(tag,className,text){const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node}
try{
  const response=await fetch('profile-data.json');
  if(!response.ok)throw new Error('Experience data is unavailable');
  const profile=await response.json();
  for(const [index,role] of profile.roles.entries()){
    const row=el('article','timeline-row');row.id=`experience-${role.id}`;
    const period=el('p','timeline-period',role.period);row.append(period);
    const details=document.createElement('details');if(index===0)details.open=true;
    const summary=document.createElement('summary');
    const identity=el('div','timeline-identity');
    identity.append(el('h3','timeline-company',role.company));
    const line=el('p','timeline-roleline');line.append(el('span','',role.title),el('span','timeline-kind',role.id==='chicago-lab'?'Per-diem / on-call':role.engagement));
    identity.append(line,el('p','timeline-summary',role.summary));
    summary.append(identity,el('span','timeline-toggle','+'));details.append(summary);
    const body=el('div','timeline-detail'),list=document.createElement('ul');
    for(const point of role.highlights||[])list.append(el('li','',point));
    body.append(list);
    if(role.technologies?.length){const tags=el('div','timeline-tags');for(const item of role.technologies)tags.append(el('span','',item));body.append(tags)}
    const link=document.createElement('a');link.className='timeline-work-link';link.href=`work.html?case=${encodeURIComponent(role.id)}`;link.textContent='Related work entry ↗';body.append(link);
    details.append(body);row.append(details);host.append(row);
  }
}catch(error){
  host.append(el('p','timeline-error','The experience timeline could not be loaded. Please use the Work page for the selected role summaries.'));
  console.error(error);
}
