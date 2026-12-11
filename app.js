const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function init(){const response=await fetch('trip.json');if(!response.ok)throw Error('일정을 불러오지 못했습니다. 잠시 후 새로고침해 주세요.');const trip=await response.json();
const tabs=$('#day-tabs');tabs.innerHTML=trip.days.map((d,i)=>`<button class="day-tab" id="itinerary-${22+i}" role="tab" aria-selected="${i===0}" aria-controls="day-panel" tabindex="${i===0?0:-1}" data-day="${i}"><b>DAY ${String(d.day).padStart(2,'0')}</b><span>${esc(d.date)} · ${esc(d.weekday)}</span></button>`).join('');
function show(i){const d=trip.days[i];tabs.querySelectorAll('button').forEach((t,j)=>{t.setAttribute('aria-selected',String(j===i));t.tabIndex=j===i?0:-1});const panel=$('#day-panel');panel.setAttribute('aria-labelledby',`itinerary-${22+i}`);panel.innerHTML=`<div class="day-layout"><div class="day-intro"><span class="tag">${esc(d.tag)} / ${esc(d.date)}</span><h3>${esc(d.title)}</h3><p>${esc(d.subtitle)}</p><a class="story-link" href="#${esc(d.journalAnchor)}">이날의 일지와 사진 보기 ↗</a></div><ol class="timeline">${d.items.map(([time,title,note,map])=>`<li class="event"><span class="time">${esc(time)}</span><div class="event-info"><h4>${esc(title)}</h4><p>${esc(note)}</p>${map?`<a class="map-link" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(map)}" target="_blank" rel="noopener noreferrer">위치 보기 ↗</a>`:''}</div></li>`).join('')}</ol></div>${d.plannedItems?`<details class="original-plan"><summary>예약 당시 계획 보기</summary><p>아래는 출발 전에 준비한 계획이며, 실제 다녀온 기록은 위 일정과 여행 일지에 담았습니다.</p><ul>${d.plannedItems.map(([time,title,note])=>`<li><strong>${esc(time)} · ${esc(title)}</strong><p>${esc(note)}</p></li>`).join('')}</ul></details>`:''}`;}
tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(Number(b.dataset.day))});tabs.addEventListener('keydown',e=>{let i=Number(e.target.closest('button')?.dataset.day);if(!Number.isInteger(i))return;if(e.key==='ArrowRight')i=(i+1)%4;else if(e.key==='ArrowLeft')i=(i+3)%4;else if(e.key==='Home')i=0;else if(e.key==='End')i=3;else return;e.preventDefault();show(i);tabs.children[i].focus()});function showLinkedDay(){const match=location.hash.match(/^#itinerary-(22|23|24|25)$/);if(match)show(Number(match[1])-22);return Boolean(match)}if(!showLinkedDay())show(1);window.addEventListener("hashchange",showLinkedDay);
$('#booking-cards').innerHTML=(trip.bookings||[]).map(b=>`<article class="booking-card"><div class="booking-top"><span>${esc(b.date)}</span><span class="confirmed">✓ 예약 확정</span></div><h3>${esc(b.title)}</h3><p class="booking-detail">${esc(b.detail)}</p><p>${esc(b.note)}</p></article>`).join('');
(trip.pickupPhotos||[]).forEach(p=>{const button=document.createElement('button');button.className='pickup-photo';const img=document.createElement('img');img.src=p.src;img.alt=p.caption;img.loading='lazy';const caption=document.createElement('span');caption.textContent=p.caption+' ↗';button.append(img,caption);button.onclick=()=>openPhoto(p);$('#pickup-gallery').append(button)});
$('#updated').textContent=`마지막 기록 · ${trip.updated}`;
const dialog=$('#lightbox');
function openPhoto(p){
 dialog.querySelector('img').src=p.src;
 dialog.querySelector('img').alt=p.caption;
 dialog.querySelector('p').textContent=p.caption;
 if(!dialog.open)dialog.showModal();
}
document.querySelectorAll('[data-journal-photo]').forEach(button=>button.addEventListener('click',()=>{
 const p=trip.photos.find(p=>p.src===button.dataset.journalPhoto)||{src:button.dataset.journalPhoto,caption:button.closest('figure').querySelector('figcaption').textContent};openPhoto(p);
}));

document.querySelectorAll('[data-story-photos]').forEach(container=>{const date=container.dataset.storyPhotos;const names=(trip.storyPhotos||{})[date];let photos=names?names.map(src=>trip.photos.find(p=>p.src===src)).filter(Boolean):trip.photos.filter(p=>p.date===date).slice(0,4);photos.forEach(p=>{const f=document.createElement('figure');f.className='journal-photo';const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',p.caption+' 크게 보기');const img=document.createElement('img');img.src=p.src;img.alt=p.caption;img.loading='lazy';b.append(img);b.onclick=()=>openPhoto(p);const c=document.createElement('figcaption');c.textContent=p.caption;f.append(b,c);container.append(f)})});
// Keep additional photos and the day's schedule in the same reading view.
for(const day of ['22','23','24','25']){
 const story=document.getElementById('journal-'+day);
 const used=new Set([...story.querySelectorAll('.journal-photo img')].map(img=>img.getAttribute('src')));
 const photos=trip.photos.filter(p=>p.date==='2026-09-'+day&&!used.has(p.src));
 const schedule=document.createElement('details');schedule.className='inline-schedule';
 const data=trip.days[Number(day)-22];
 schedule.innerHTML=`<summary>이날의 일정</summary><ol>${data.items.map(([time,title,note])=>`<li><span>${esc(time)}</span><div><strong>${esc(title)}</strong><p>${esc(note)}</p></div></li>`).join('')}</ol>`;
 story.querySelector('.story-header').after(schedule);
 const album=document.createElement('section');album.className='inline-album';album.id='album-2026-09-'+day;
 album.innerHTML=`<h3>이날의 다른 장면들 <span>${photos.length}장의 사진</span></h3>`;
 const grid=document.createElement('div');grid.className='gallery-grid';
 photos.forEach(p=>{const b=document.createElement('button');b.className='photo';b.type='button';const img=document.createElement('img');img.src=p.src;img.alt=p.caption;img.loading='lazy';const caption=document.createElement('p');caption.textContent=p.shortCaption||p.caption;b.append(img,caption);b.onclick=()=>openPhoto(p);grid.append(b)});
 album.append(grid);if(photos.length)story.querySelector('.story-connections').before(album);
}
const photoPositions=new Map(trip.photos.filter(p=>p.position).map(p=>[p.src,p.position]));
document.querySelectorAll('.journal-photo img,.photo img').forEach(img=>{const position=photoPositions.get(img.getAttribute('src'));if(position)img.style.objectPosition=position});
setupReadingViews();}

function setupReadingViews(){
 const main=document.querySelector('main');
 const sections=[...main.children];
 const readerNav=document.createElement('nav');readerNav.className='reader-nav';readerNav.setAttribute('aria-label','여행 이야기 이동');
 readerNav.innerHTML='<a href="#journal">← 이야기 목차</a>'+['22','23','24','25'].map((day,i)=>`<a href="#journal-${day}" data-reader-day="${day}">DAY ${i+1} · 9.${day}</a>`).join('');
 main.before(readerNav);
 const hub=document.createElement('nav');hub.className='story-connections';hub.setAttribute('aria-label','여행 정보');hub.innerHTML='<a href="#itinerary">여행 일정</a><a href="#bookings">예약·픽업 안내</a><a href="#notes">여행 메모</a>';document.getElementById('journal').append(hub);
 function route(){
  let id=decodeURIComponent(location.hash.slice(1)||'home');
  if(id==='album')id='journal';
  const legacyAlbum=id.match(/^album-2026-09-(22|23|24|25)$/);
  if(legacyAlbum&&!document.getElementById(id))id='journal-'+legacyAlbum[1];
  const target=document.getElementById(id);
  const section=target?.closest('main > section');
  const story=section && /^journal-(22|23|24|25)$/.test(section.id);
  const home=!section||['home','journal'].includes(section.id);
  sections.forEach(el=>{el.hidden=home?!['home','journal'].includes(el.id)&&!el.classList.contains('trip-strip'):el!==section});
  readerNav.hidden=home;
  readerNav.querySelectorAll('[data-reader-day]').forEach(a=>{if(story&&section.id==='journal-'+a.dataset.readerDay)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  document.title=story?`9월 ${section.id.slice(-2)}일 이야기 · 함께여서 오래 남는 푸켓`:'함께여서 오래 남는 푸켓 · 김인권, 김인용, 윤명숙의 여행 기록';
  if(target&&!target.hidden)requestAnimationFrame(()=>{if(story&&target===section)window.scrollTo({top:0,behavior:'instant'});else target.scrollIntoView({behavior:'instant',block:'start'})});
 }
 window.addEventListener('hashchange',route);route();
}

init().catch(e=>{$('#day-panel').textContent=e.message});
$('#share').onclick=async()=>{let message='링크를 복사했어요';try{await navigator.clipboard.writeText(location.href)}catch{message='주소창의 링크를 복사해 공유해 주세요'}$('#toast').textContent=message;$('#toast').classList.add('show');setTimeout(()=>$('#toast').classList.remove('show'),3000)};
$('#lightbox .close').onclick=()=>$('#lightbox').close();$('#lightbox').addEventListener('click',e=>{if(e.target===$('#lightbox'))$('#lightbox').close()});

