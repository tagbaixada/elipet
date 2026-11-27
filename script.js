const dialog=document.querySelector('#bookingDialog'),openBtn=document.querySelector('#openBooking'),floatingOpenBtn=document.querySelector('#openBookingFloating'),closeBtn=document.querySelector('#closeBooking'),form=document.querySelector('#bookingForm'),taxi=document.querySelector('#taxidogFields'),tosa=document.querySelector('#tosaFields');
const openBooking=()=>dialog.showModal();openBtn.addEventListener('click',openBooking);floatingOpenBtn.addEventListener('click',openBooking);closeBtn.addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
const services=()=>[...form.querySelectorAll('input[name="service"]:checked')].map(el=>el.value);
form.querySelectorAll('input[name="service"]').forEach(el=>el.addEventListener('change',()=>{const selected=services();taxi.hidden=!selected.includes('Táxidog');tosa.hidden=!selected.includes('Tosa');document.querySelector('#number').required=selected.includes('Táxidog')}));
const cep=document.querySelector('#cep'),cepStatus=document.querySelector('#cepStatus');let cepTimer;
cep.addEventListener('input',()=>{let digits=cep.value.replace(/\D/g,'').slice(0,8);cep.value=digits.length>5?digits.slice(0,5)+'-'+digits.slice(5):digits;clearTimeout(cepTimer);if(digits.length===8)cepTimer=setTimeout(fetchCep,350)});
async function fetchCep(){const code=cep.value.replace(/\D/g,'');cepStatus.textContent='Consultando CEP…';try{const resp=await fetch('https://viacep.com.br/ws/'+code+'/json/');const data=await resp.json();if(data.erro)throw Error('CEP não encontrado.');document.querySelector('#address').value=[data.logradouro,data.bairro].filter(Boolean).join(', ');cepStatus.textContent=[data.localidade,data.uf].filter(Boolean).join(' / ')+' — endereço preenchido';}catch(err){cepStatus.textContent=err.message||'Não foi possível consultar. Preencha o endereço manualmente.'}}
form.addEventListener('submit',e=>{e.preventDefault();const chosen=services();if(!chosen.length){alert('Selecione pelo menos um serviço.');return}const pet=document.querySelector('#petName').value.trim(),first=form.querySelector('input[name="firstVisit"]:checked')?.value||'Não informado';let msg='Olá, Elipet! 🐾 Gostaria de agendar.\n\n*Serviços:* '+chosen.join(', ')+'\n*Pet:* '+pet+'\n*Primeira visita:* '+first;if(chosen.includes('Tosa'))msg+='\n*Tipo de tosa:* '+(document.querySelector('#tosaType').value.trim()||'A combinar');if(chosen.includes('Táxidog'))msg+='\n*CEP:* '+cep.value+'\n*Endereço:* '+document.querySelector('#address').value+'\n*Número:* '+document.querySelector('#number').value+'\n*Complemento:* '+document.querySelector('#complement').value+'\n*Referência:* '+document.querySelector('#reference').value;window.open('https://wa.me/5513991909853?text='+encodeURIComponent(msg),'_blank','noopener');dialog.close()});
// Stories em tela única: avanço automático e navegação por toque/clique.
const storyRail=document.querySelector('#storyRail');
const storyItems=[...storyRail.querySelectorAll('.story img')].map(img=>({src:img.getAttribute('src'),alt:img.alt}));
if(storyItems.length){
  let storyIndex=0,storyTimer;
  const duration=5000;
  storyRail.innerHTML='<div class="story-progress" aria-hidden="true"></div><img class="story-stage-image" alt=""><button class="story-tap-zone previous" type="button" aria-label="Story anterior"></button><button class="story-tap-zone next" type="button" aria-label="Próximo story"></button><span class="story-counter" aria-live="polite"></span>';
  const progress=storyRail.querySelector('.story-progress'),stageImage=storyRail.querySelector('.story-stage-image'),counter=storyRail.querySelector('.story-counter');
  const segments=storyItems.map(()=>{const segment=document.createElement('span');segment.className='story-progress-segment';const fill=document.createElement('span');fill.className='story-progress-fill';segment.append(fill);progress.append(segment);return segment});
  function showStory(index){
    storyIndex=(index+storyItems.length)%storyItems.length;clearTimeout(storyTimer);
    const item=storyItems[storyIndex];stageImage.src=item.src;stageImage.alt=item.alt;
    stageImage.classList.remove('zoom-in','zoom-out');
    stageImage.style.animation='none';void stageImage.offsetWidth;
    stageImage.classList.add(storyIndex%2===0?'zoom-in':'zoom-out');
    segments.forEach((segment,i)=>{segment.classList.toggle('is-done',i<storyIndex);segment.classList.toggle('is-active',i===storyIndex)});
    progress.style.setProperty('--story-duration',duration+'ms');
    counter.textContent=(storyIndex+1)+' / '+storyItems.length;
    storyTimer=setTimeout(()=>showStory(storyIndex+1),duration);
  }
  storyRail.querySelector('.story-tap-zone.previous').addEventListener('click',()=>showStory(storyIndex-1));
  storyRail.querySelector('.story-tap-zone.next').addEventListener('click',()=>showStory(storyIndex+1));
  storyRail.addEventListener('keydown',event=>{if(event.key==='ArrowLeft')showStory(storyIndex-1);if(event.key==='ArrowRight'||event.key===' ')showStory(storyIndex+1)});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(storyTimer);else showStory(storyIndex)});
  showStory(0);
}
// Mantém a faixa de avaliações deslizando suavemente.
function autoScrollRail(el,interval=5400){
  let pause=false;
  el.addEventListener('pointerenter',()=>pause=true);
  el.addEventListener('pointerleave',()=>pause=false);
  el.addEventListener('touchstart',()=>pause=true,{passive:true});
  setInterval(()=>{if(pause||document.hidden)return;const end=el.scrollWidth-el.clientWidth;if(end<5)return;if(el.scrollLeft>=end-8)el.scrollTo({left:0,behavior:'smooth'});else el.scrollBy({left:el.children[0].getBoundingClientRect().width+14,behavior:'smooth'});},interval);
}
autoScrollRail(document.querySelector('#reviewRail'),5400);
