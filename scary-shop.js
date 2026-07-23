(()=>{
"use strict";
const HEROES=[
{id:"red",name:"Красный демон",kind:"ДЕМОН",desc:"Неумолимый охотник из главного коридора"},
{id:"ghost",name:"Белый призрак",kind:"ПРИЗРАК",desc:"Бесшумно проходит через архив и шахты"},
{id:"skull",name:"Скелет",kind:"КОСТЯНОЙ СТРАЖ",desc:"Тяжёлый противник из кухни"},
{id:"shadow",name:"Тень",kind:"ТЕНЕВОЙ ДВОЙНИК",desc:"Появляется там, где гаснет свет"},
{id:"crawler",name:"Ползун",kind:"МУТАНТ-ТАРАКАН",desc:"Шестилапый таракан с длинными усами, панцирем и быстрым рывком по вентиляции"},
{id:"wolf",name:"Лунный зверь",kind:"ЗВЕРЬ",desc:"Становится опаснее рядом с фонарём"},
{id:"rust",name:"Ржавый охотник",kind:"МЕХАНИЧЕСКИЙ ОХОТНИК",desc:"Старый автоматон, который никогда не останавливается"},
{id:"void",name:"Пустотник",kind:"ПАУК БЕЗДНЫ",desc:"Восьмилапый паук с множеством глаз, искажающий камеры и свет"}
];
const THEMES=[
["classic","Классический","Исходный облик героя","#9c3127","#190504","#ff281c","free",0],
["inferno","Инферно","Лавовые трещины, обугленная броня и огненное ядро","#ff4b16","#260200","#ff8a23","buy",8],
["frost","Ледяной кошмар","Ледяные шипы, иней и холодное дыхание","#7ce8ff","#072236","#d8fbff","buy",10],
["toxic","Токсичный мутант","Кислотные резервуары и ядовитый туман","#92ff38","#122700","#c6ff5d","buy",12],
["royal","Король кошмара","Корона, тяжёлая броня и древние руны","#ffd45a","#3a2100","#fff0a5","buy",15],
["cyber","Кибер-охотник","Неоновая броня, визор и энергетические кабели","#21e6ff","#06162a","#7ff5ff","buy",18],
["glitch","Ошибка 404","Разорванная цифровая оболочка и сбои изображения","#ff43da","#061f22","#57fff1","buy",20],
["abyss","Бездна","Чёрная материя, фиолетовое ядро и живые тени","#9d45ff","#050008","#df5cff","buy",22],
["bloodmoon","Кровавая луна","Костяная броня и багровое лунное свечение","#ff354b","#250008","#ff8290","buy",24],
["crystal","Кристальный титан","Гранёные пластины и светящийся кристалл в груди","#5ee7ff","#11204c","#a8f7ff","buy",26],
["phantom","Фантом","Полупрозрачное тело, цепи и призрачный дым","#e5ffff","#25323a","#ffffff","ad",0],
["samurai","Проклятый самурай","Маска они, клинки и разорванные доспехи","#ff5757","#261018","#ffc15c","ad",0],
["biomech","Биомеханика","Живые мышцы, металл и пульсирующие трубки","#d85d6f","#1b0710","#ff96a5","ad",0],
["storm","Повелитель бури","Грозовые катушки, молнии и электрический ореол","#78a9ff","#071327","#d4e3ff","ad",0],
["ancient","Древний страж","Каменные пластины, мох и золотые письмена","#b8a06c","#272014","#e9d99d","ad",0],
["nightmare","Истинный кошмар","Дополнительные глаза, шипы и живая пасть","#ff174f","#180006","#ff5579","ad",0]
];
const SKINS=HEROES.flatMap((h,hi)=>THEMES.map((t,ti)=>({hero:h.id,id:`${h.id}_${t[0]}`,style:t[0],name:`${h.name}: ${t[1]}`,short:t[1],desc:t[2],palette:{a:t[3],b:t[4],glow:t[5]},type:t[6],cost:t[7]+hi*2,rarity:ti<1?"ОБЫЧНЫЙ":ti<4?"РЕДКИЙ":ti<9?"ЭПИЧЕСКИЙ":ti<14?"ЛЕГЕНДАРНЫЙ":"МИФИЧЕСКИЙ"})));
const KEY="sn_meta_v4",PROMO="зак1989рытие";
const defaults={shards:80,selectedHero:"red",equipped:Object.fromEntries(HEROES.map(h=>[h.id,`${h.id}_classic`])),unlocked:HEROES.map(h=>`${h.id}_classic`),promos:{},rewarded:{}};
function load(){try{const r=JSON.parse(localStorage.getItem(KEY)||"null")||{};return {...defaults,...r,equipped:{...defaults.equipped,...(r.equipped||{})},unlocked:[...new Set([...defaults.unlocked,...(r.unlocked||[])])]}}catch{return structuredClone(defaults)}}
let state=load(),ysdk=null,player=null;
function save(){localStorage.setItem(KEY,JSON.stringify(state));render();}
function toast(t){const x=document.getElementById("snToast");if(!x)return;x.textContent=t;x.classList.add("show");setTimeout(()=>x.classList.remove("show"),2200)}
function getSkin(hero){return SKINS.find(s=>s.id===state.equipped[hero])||SKINS.find(s=>s.hero===hero&&s.style==="classic")}
function portrait(s,large=false){return `<div class="skinPortrait hero-${s.hero} skin-${s.style} ${large?'large':''}" style="--skinA:${s.palette.a};--skinB:${s.palette.b};--skinGlow:${s.palette.glow}"><i class="pAura"></i><i class="pBack"></i><i class="pBody"><b class="pCore"></b><b class="pRibs"></b></i><i class="pArm pArmL"></i><i class="pArm pArmR"></i><i class="pHead"><b class="pEar pEarL"></b><b class="pEar pEarR"></b><b class="pHorn pHornL"></b><b class="pHorn pHornR"></b><b class="pEye pEyeL"></b><b class="pEye pEyeR"></b><b class="pMouth"></b><b class="pCrack"></b></i><i class="pParticles"></i></div>`}
function renderHeroes(){const el=document.getElementById("snHeroGrid");if(!el)return;el.innerHTML=HEROES.map(h=>{const s=getSkin(h.id);return `<button class="snHero ${state.selectedHero===h.id?'active':''}" data-hero="${h.id}">${portrait(s)}<span><b>${h.name}</b><small>${h.kind}</small></span></button>`}).join("");el.querySelectorAll(".snHero").forEach(b=>b.onclick=()=>{state.selectedHero=b.dataset.hero;save()})}
function card(s){const owned=state.unlocked.includes(s.id),eq=state.equipped[s.hero]===s.id;return `<article class="snCard ${owned?'owned':'locked'} ${eq?'equipped':''}" data-id="${s.id}">${portrait(s)}<div class="snMeta"><span class="snRarity">${s.rarity}</span><h3>${s.short}</h3><p>${s.desc}</p></div><button class="snAction ${s.type}" ${eq?'disabled':''}>${eq?'ВЫБРАН':owned?'ВЫБРАТЬ':s.type==='ad'?'📺 ОТКРЫТЬ ЗА РЕКЛАМУ':`КУПИТЬ — ${s.cost} 🌑`}</button></article>`}
function renderSkins(){const el=document.getElementById("snSkinGrid");if(!el)return;const list=SKINS.filter(s=>s.hero===state.selectedHero);el.innerHTML=list.map(card).join("");el.querySelectorAll(".snCard").forEach(c=>c.querySelector("button").onclick=()=>useSkin(SKINS.find(s=>s.id===c.dataset.id)))}
function useSkin(s){if(state.unlocked.includes(s.id)){state.equipped[s.hero]=s.id;save();toast("Выбран: "+s.short);return}if(s.type==='ad'){rewarded(s);return}if(state.shards<s.cost){toast("Не хватает осколков");return}state.shards-=s.cost;state.unlocked.push(s.id);state.equipped[s.hero]=s.id;save();toast("Открыт: "+s.short)}
function rewarded(s){if(!ysdk?.adv?.showRewardedVideo){state.unlocked.push(s.id);state.equipped[s.hero]=s.id;save();toast("Тестовый режим: скин открыт");return}let ok=false;ysdk.adv.showRewardedVideo({callbacks:{onRewarded:()=>{ok=true;state.unlocked.push(s.id);state.equipped[s.hero]=s.id;save();toast("Скин открыт")},onClose:()=>{if(!ok)toast("Досмотри рекламу")},onError:()=>toast("Реклама недоступна")}})}
function promo(){const i=document.getElementById("snPromoInput"),m=document.getElementById("snPromoMsg"),v=i.value.trim().toLowerCase();if(v!==PROMO){m.textContent="Неверный промокод";return}if(state.promos[v]){m.textContent="Уже использован";return}state.promos[v]=1;state.shards+=50;save();m.textContent="Получено 50 осколков!"}
const QKEY="sn_night_quests_v2";
let q={night:0,cam:0,light:0,mask:0,defense:0,minutes:0,paid:false};
function qload(){try{q={...q,...JSON.parse(localStorage.getItem(QKEY)||"{}")}}catch(e){}}
function qsave(){localStorage.setItem(QKEY,JSON.stringify(q));renderQuests()}
function currentN(){try{return Number(typeof currentNight!=="undefined"?currentNight:1)||1}catch(e){return 1}}
function gameActive(){try{return typeof gameStarted!=="undefined"&&gameStarted&&!paused}catch(e){return false}}
function resetQ(){const n=currentN();q={night:n,cam:0,light:0,mask:0,defense:0,minutes:0,paid:false};qsave()}
function questTargets(){const n=currentN();return {cam:4+n*2,light:6+n*2,mask:2+Math.ceil(n/2),defense:3+n,minutes:300}}
function qitems(){const t=questTargets();return [
 [`Открыть камеры ${t.cam} раз`,q.cam>=t.cam,`${Math.min(q.cam,t.cam)}/${t.cam}`],
 [`Использовать фонарь ${t.light} раз`,q.light>=t.light,`${Math.min(q.light,t.light)}/${t.light}`],
 [`Надеть маску ${t.mask} раз`,q.mask>=t.mask,`${Math.min(q.mask,t.mask)}/${t.mask}`],
 [`Отразить угрозу ${t.defense} раз`,q.defense>=t.defense,`${Math.min(q.defense,t.defense)}/${t.defense}`],
 ["Продержаться до 5:00",q.minutes>=300,q.minutes>=300?"5:00":"..."]
]}
function questReward(){return 20+currentN()*10}
function renderQuests(){const el=document.getElementById("snQuestList");if(!el)return;const n=currentN();if(q.night!==n&&!gameActive()){q.night=n}const items=qitems();el.innerHTML=`<h3>НОЧЬ ${n}: 5 ЗАДАНИЙ</h3>${items.map(x=>`<div class="snQuest ${x[1]?"done":""}"><span>${x[1]?"✓":"○"} ${x[0]}</span><b>${x[2]}</b></div>`).join("")}<div class="snQuestReward">${q.paid?"НАГРАДА ПОЛУЧЕНА":`Выполни все 5: +${questReward()} осколков кошмара`}</div>`}
function rewardQ(){if(q.paid||!qitems().every(x=>x[1]))return;q.paid=true;state.shards+=questReward();save();qsave();toast(`Все 5 заданий выполнены! +${questReward()} осколков`)}
function render(){renderHeroes();renderSkins();renderQuests();document.querySelectorAll("[data-sn-balance]").forEach(x=>x.textContent=state.shards);const h=HEROES.find(x=>x.id===state.selectedHero),s=getSkin(h.id),stage=document.getElementById("snStage");if(stage)stage.innerHTML=`${portrait(s,true)}<div><small>${h.kind}</small><h2>${h.name}</h2><p>${h.desc}</p><b>${s.short}</b></div>`}
function build(){const hub=document.createElement("section");hub.id="snHub";hub.innerHTML=`<div class="snPanel"><header class="snHead"><div><small>КОЛЛЕКЦИЯ ИЗ 128 ОБЛИКОВ</small><h1>АРСЕНАЛ КОШМАРА</h1></div><button class="snClose">×</button></header><div class="snBalance">🌑 Осколки кошмара: <b data-sn-balance></b></div><div id="snStage" class="snStage"></div><div id="snHeroGrid" class="snHeroGrid"></div><nav class="snTabs"><button class="snTab active" data-page="skins">СКИНЫ</button><button class="snTab" data-page="quests">ЗАДАНИЯ НОЧИ</button><button class="snTab" data-page="promo">ПРОМОКОД</button></nav><div id="snPage-skins" class="snPage active"><div id="snSkinGrid" class="snGrid"></div></div><div id="snPage-quests" class="snPage"><div id="snQuestList" class="snQuestBox"></div></div><div id="snPage-promo" class="snPage"><div class="snPromoBox"><h3>СЕКРЕТНЫЙ ПРОМОКОД</h3><input id="snPromoInput" placeholder="Введите код"><button id="snPromoActivate">АКТИВИРОВАТЬ</button><div id="snPromoMsg"></div></div></div></div>`;document.body.append(hub);const t=document.createElement("div");t.id="snToast";document.body.append(t);hub.querySelector('.snClose').onclick=()=>hub.classList.remove('active');hub.querySelectorAll('.snTab').forEach(b=>b.onclick=()=>{hub.querySelectorAll('.snTab,.snPage').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.getElementById('snPage-'+b.dataset.page).classList.add('active')});document.getElementById('snPromoActivate').onclick=promo;const nav=document.querySelector('.mainMenuNav');if(nav){let b=document.getElementById('snShopButton');if(!b){b=document.createElement('button');b.id='snShopButton';b.className='menuButton';b.innerHTML='<b>СКИНЫ</b><small>128 обликов, задания и промокоды</small>';nav.insertBefore(b,document.getElementById('settingsButton')||null)}b.onclick=()=>{render();hub.classList.add('active')}}render()}
async function initYandex(){try{if(!window.YaGames)return;ysdk=await YaGames.init();player=await ysdk.getPlayer();ysdk.features.LoadingAPI?.ready()}catch(e){console.warn(e)}}
qload();
document.addEventListener("click",e=>{
 if(!gameActive())return;
 if(e.target.closest("#cameraButton,#closeCamera,.camButton")){q.cam++;qsave()}
 if(e.target.closest("#flashButton")){q.light++;qsave()}
 if(e.target.closest("#maskButton")){q.mask++;qsave()}
 if(e.target.closest("#windButton,#cameraRepairButton")){q.defense++;qsave()}
 rewardQ();
});
setInterval(()=>{
 if(gameActive()){
  try{q.minutes=Math.max(q.minutes,Number(gameMinutes)||0)}catch(e){}
  rewardQ();qsave();
 }
},2000);
setTimeout(()=>{
 try{
  if(typeof startGame==="function"){
   const originalStart=startGame;
   startGame=function(){if(q.night!==currentN()||q.paid)resetQ();else resetQ();return originalStart.apply(this,arguments)};
  }
  if(typeof repelFlash==="function"){
   const originalRepel=repelFlash;
   repelFlash=function(){const before=(typeof enemies!=="undefined"?enemies.filter(e=>e.location==="office").length:0);const r=originalRepel.apply(this,arguments);setTimeout(()=>{try{const after=enemies.filter(e=>e.location==="office").length;if(after<before){q.defense++;qsave();rewardQ()}}catch(e){}},1000);return r};
  }
 }catch(e){console.warn("Quest hooks",e)}
},0);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{build();initYandex()});else{build();initYandex()}
window.ScaryNightShop={getSkin,state,open:()=>document.getElementById('snHub')?.classList.add('active')};
})();
