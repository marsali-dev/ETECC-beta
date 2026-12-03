function setTheme(t){document.documentElement.setAttribute('data-theme',t)}
const planos=[
 {n:"ESSÊNCIA",p:"R$ 249/mês",feat:["Link de internet 1GB","Wi-Fi gerenciado"],ideal:"Times pequenos (1–10) com uso local",nao:"Não recomendado para servidores locais de alto tráfego",hi:false},
 {n:"INTELIGENTE",p:"R$ 599/mês",feat:["Link de internet 1GB","Wi-Fi gerenciado","Hotspot","Suporte Empresarial","NOC Premium","Firewall e segurança de rede","Mini nobreak"],ideal:"Empresas híbridas de 11–200 colaboradores",nao:"Não recomendado se sua operação depende 100% de nuvem crítica",hi:true},
 {n:"PRO",p:"Sob consulta",feat:["Link de internet 1GB","Wi-Fi gerenciado","Hotspot","Suporte Empresarial","NOC Premium","Firewall e segurança de rede","Mini nobreak","Redundância 5GB ou Fibra"],ideal:"Operações 200+ colaboradores, alta dependência de cloud",nao:"Sem limitação relevante — inclui redundância total",hi:false}
];
function renderPlanos(destaque){
 document.getElementById('planos-grid').innerHTML=planos.map(pl=>`
  <div class="rounded-2xl p-6 ${pl.hi||destaque===pl.n?'card-hi text-white':'surf'} ${destaque===pl.n?'ring-2 ring-white':''}">
   <div class="text-lg font-black mb-1">${pl.n}</div><div class="${pl.hi?'text-white/80':'tx2'} mb-4 text-sm">${pl.p}</div>
   <button onclick="goOnboard('${pl.n}')" class="${pl.hi?'bg-black':'redgrad'} text-white font-bold px-4 py-2 rounded-lg text-sm mb-4">Contratar!</button>
   <ul class="text-sm space-y-1.5 mb-4">${pl.feat.map(f=>`<li>✅ ${f}</li>`).join('')}</ul>
   <div class="text-xs ${pl.hi?'text-white/80':'tx2'} border-t border-white/10 pt-3"><b>Ideal para:</b> ${pl.ideal}<br>${pl.nao}</div>
  </div>`).join('');
}
renderPlanos();
const planosMovel=[
 {giga:1,preco:"29,90",whats:false},
 {giga:3,preco:"34,90",whats:true},
 {giga:5,preco:"39,90",whats:true}
];
function renderMovel(){
 document.getElementById('movel-grid').innerHTML=planosMovel.map(m=>`
  <div class="surf border-2 border-white/10 rounded-2xl p-8 text-center flex flex-col items-center">
   <div class="text-5xl font-black">${m.giga}</div>
   <div class="redgrad text-white text-xs font-bold px-3 py-1 rounded-md mt-1">GIGA</div>
   <div class="w-10 border-t-2 border-[var(--red)] my-4"></div>
   ${m.whats?'<div class="flex items-center gap-2 text-sm mb-3"><span class="w-6 h-6 rounded-full bg-[var(--red)] text-white flex items-center justify-center text-xs">💬</span> WhatsApp livre</div>':'<div class="h-8 mb-3"></div>'}
   <div class="text-2xl font-black mb-4">R$${m.preco}</div>
   <button onclick="goOnboard('Móvel ${m.giga}GB')" class="redgrad text-white font-bold px-5 py-2.5 rounded-full text-sm flex items-center gap-2">Contrate agora! <span>💬</span></button>
  </div>`).join('');
}
renderMovel();
function showView(v){
 document.getElementById('view-cliente').classList.toggle('hidden',v!=='cliente');
 document.getElementById('view-parceiro').classList.toggle('hidden',v!=='parceiro');
 window.scrollTo({top:0});
}
function showTab(t){
 document.querySelectorAll('.pt-pane').forEach(e=>e.classList.add('hidden'));
 document.getElementById('pt-'+t).classList.remove('hidden');
 document.querySelectorAll('.pt-tab').forEach(e=>e.classList.toggle('surf',e.dataset.tab===t));
}
let answers={};
function startDiag(){document.getElementById('diag').classList.remove('hidden');document.getElementById('diag').scrollIntoView({behavior:'smooth'})}
function step(n){document.querySelectorAll('.diag-step').forEach(e=>e.classList.add('hide'));document.getElementById(n?('diag-q'+n):'diag-result').classList.remove('hide');document.getElementById('diag-bar').style.width=(n?((n-1)/3*100):100)+'%'}
function pick(k,v){
 answers[k]=v;
 if(k==='col'){step(2)}
 else if(k==='nuvem'){step(3)}
 else if(k==='seg'){
  document.getElementById('diag-bar').style.width='100%';
  let rec = answers.nuvem==='Alta'||answers.col==='200+' ? 'PRO' : (answers.col==='1–10'&&answers.nuvem==='Baixa') ? 'ESSÊNCIA' : 'INTELIGENTE';
  document.querySelectorAll('.diag-step').forEach(e=>e.classList.add('hide'));
  const r=document.getElementById('diag-result'); r.classList.remove('hide');
  r.innerHTML=`<div class="card-hi text-white rounded-2xl p-6 text-center"><div class="text-white/80 text-sm">Recomendamos</div><div class="text-3xl font-black my-2">${rec}</div><p class="text-white/85 text-sm">Baseado em: ${answers.col} colaboradores, nuvem ${answers.nuvem}, segmento ${answers.seg}.</p><button onclick="goOnboard('${rec}')" class="bg-black text-white font-bold px-6 py-3 rounded-lg mt-4">Quero este plano</button></div>`;
  renderPlanos(rec);
  document.getElementById('planos').scrollIntoView({behavior:'smooth'});
 }
}
function goOnboard(pl){
 document.getElementById('ob-title').textContent='Contratar plano '+pl;
 document.getElementById('onboard').classList.remove('hidden');
 document.getElementById('onboard').scrollIntoView({behavior:'smooth'});
}
const mockCNPJ={"11222333000181":{razao:"Padaria Bom Sabor LTDA",end:"Rua das Flores, 120 — São Paulo/SP",ramo:"Padaria e Confeitaria"}};
function maskCnpj(el){
 let v=el.value.replace(/\D/g,'').slice(0,14);
 el.value=v.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2}).*/,'$1.$2.$3/$4-$5');
 if(v.length===14){
  document.getElementById('cnpj-status').textContent='Consultando Receita Federal...';
  setTimeout(()=>{
   const d=mockCNPJ[v]||{razao:"Empresa Demonstração LTDA",end:"Av. Paulista, 1000 — São Paulo/SP",ramo:"Serviços de Tecnologia"};
   document.getElementById('af-razao').textContent=d.razao;document.getElementById('af-end').textContent=d.end;document.getElementById('af-ramo').textContent=d.ramo;
   document.getElementById('autofill').classList.remove('hidden');document.getElementById('cnpj-status').textContent='';
  },600);
 } else {document.getElementById('cnpj-status').textContent='';document.getElementById('autofill').classList.add('hidden')}
}
function submitLead(){document.getElementById('ob-step1').classList.add('hidden');document.getElementById('ob-success').classList.remove('hidden')}
async function submitPartnership(event){
 event.preventDefault();
 const form=event.currentTarget;
 const button=form.querySelector('button[type="submit"]');
 const status=document.getElementById('partnership-status');
 button.disabled=true;
 status.textContent='Enviando proposta...';
 try{
  const response=await fetch('/api/parcerias',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
  const result=await response.json();
  if(!response.ok) throw new Error(result.erro||'Não foi possível enviar a proposta.');
  form.reset();
  status.textContent='Proposta registrada. A equipe ETECC poderá entrar em contato pelos dados informados.';
 }catch(error){
  status.textContent=error.message||'Falha ao enviar. Verifique sua conexão e tente novamente.';
 }finally{
  button.disabled=false;
 }
}
function genLink(){
 const camp=(document.getElementById('camp').value||'geral').toLowerCase().replace(/[^a-z0-9]+/g,'-');
 const link='https://eteccnet.com.br/p/parc482-'+camp+'-'+Math.random().toString(36).slice(2,6);
 document.getElementById('link-txt').textContent=link;document.getElementById('qr').innerHTML='';
 new QRCode(document.getElementById('qr'),{text:link,width:110,height:110,colorDark:"#C81428"});
 document.getElementById('wa-link').href='https://wa.me/?text='+encodeURIComponent('Contrate a ETECC com meu link de parceiro e ganhe prioridade na instalação: '+link);
 document.getElementById('link-out').classList.remove('hidden');
}
