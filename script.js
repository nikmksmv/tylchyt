// ТЫЛЧЫТ: навигация, задания, профиль и сохранение данных.
(() => {
  "use strict";
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const STORAGE_KEY = "tylchyt-progress-v1";
  const LEVELS = [
    {id:"nature",name:"Природа Якутии",icon:"❄️",desc:"Открой слова о северной земле, воде и небе.",category:"Природа Якутии"},
    {id:"animals",name:"Животный мир",icon:"🦌",desc:"Познакомься с животными родного края.",category:"Животный мир"},
    {id:"family",name:"Семья и человек",icon:"♡",desc:"Слова о близких, людях и общении.",category:"Семья и человек"},
    {id:"home",name:"Дом и быт",icon:"⌂",desc:"Предметы и понятия повседневной жизни.",category:"Дом и быт"},
    {id:"culture",name:"Культура народа саха",icon:"✺",desc:"Узнай слова, связанные с культурой саха.",category:"Культура народа саха"},
    {id:"olonkho",name:"Олонхо и традиции",icon:"ᛟ",desc:"Прикоснись к миру эпоса и традиций.",category:"Олонхо и традиции"}
  ];
  const CULTURE = [
    {title:"Олонхо",icon:"📜",text:"Олонхо — героический эпос народа саха. Сказители-олонхосуты исполняли его нараспев, соединяя повествование, речь и пение. В 2005 году ЮНЕСКО провозгласила якутский героический эпос Олонхо шедевром устного и нематериального наследия человечества; позднее он был включён в Репрезентативный список.",fact:"Олонхо — живое устное исполнительское искусство."},
    {title:"Ысыах",icon:"☀️",text:"Ысыах — традиционный летний праздник народа саха, связанный с встречей лета, обновлением природы и благопожеланиями. Важные элементы праздника — круговой танец осуохай, обряд благословения алгыс и общая трапеза.",fact:"Праздник объединяет людей и сохраняет традиции."},
    {title:"Хомус",icon:"🎵",text:"Хомус — якутский варган, небольшой язычковый музыкальный инструмент. Звук возникает от колебания язычка, а исполнитель меняет тембр и обертоны с помощью положения рта и дыхания.",fact:"Хомус относится к семейству варганов."},
    {title:"Национальная одежда",icon:"🧥",text:"Традиционная одежда саха формировалась с учётом резко континентального климата. Использовались мех, кожа, сукно и другие доступные материалы. Крой, отделка и украшения могли различаться по назначению одежды, времени года и местной традиции.",fact:"Одежда сочетала практичность и декоративное мастерство."},
    {title:"Традиционное жилище",icon:"🏡",text:"Исторические жилища народа саха менялись в зависимости от сезона и хозяйственного уклада. Встречались летние и зимние типы построек; материалы и конструкция учитывали природные условия региона.",fact:"Жилище было приспособлено к суровому климату."},
    {title:"Якутская природа",icon:"🌲",text:"Республика Саха (Якутия) известна обширными пространствами тайги и тундры, реками, горами и многолетней мерзлотой. Климат отличается большими сезонными контрастами температур.",fact:"Якутия — крупнейший по площади субъект России."},
    {title:"Национальные традиции",icon:"🌿",text:"Традиционная культура саха включает устное творчество, музыку, ремёсла, обрядовые практики, коневодство и скотоводство. Конкретные обычаи могут различаться в разных улусах и семьях.",fact:"Культура сохраняется и развивается благодаря людям."}
  ];
  const defaultState = () => ({name:"",xp:0,streak:0,lastVisit:"",favorites:[],known:[],completed:0,rewarded:[],theme:"light",lessonRuns:0});
  let state = loadState(), lesson = null, toastTimer;
  function loadState(){try{return {...defaultState(),...JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}")}}catch(e){return defaultState()}}
  function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state));updateStats()}
  function today(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
  function dayDiff(a,b){return Math.round((new Date(b+"T12:00:00")-new Date(a+"T12:00:00"))/86400000)}
  function recordVisit(){const t=today();if(state.lastVisit!==t){if(state.lastVisit && dayDiff(state.lastVisit,t)===1)state.streak++;else if(!state.lastVisit || dayDiff(state.lastVisit,t)>1)state.streak=1;state.lastVisit=t;save()}}
  function levelInfo(){if(state.xp>=500)return {name:"Мастер языка",min:500,next:800};if(state.xp>=250)return {name:"Знаток",min:250,next:500};if(state.xp>=100)return {name:"Исследователь",min:100,next:250};return {name:"Начинающий",min:0,next:100}}
  function updateStats(){
    const info=levelInfo(), pct=Math.min(100,Math.round(state.xp/info.next*100));
    ["topXp","homeXp","profileXp"].forEach(id=>{const el=$("#"+id);if(el)el.textContent=id==="topXp"?`${state.xp} XP`:state.xp});
    const set=(id,v)=>{const el=$("#"+id);if(el)el.textContent=v};
    set("homeStreak",`${state.streak} 🔥`);set("homeLessons",state.completed);set("knownWords",`${state.known.length} слов изучено`);
    set("progressPercent",`${Math.min(100,Math.round(state.known.length/WORDS.length*100))}%`);
    set("nextLevel",info.name);set("streakText",state.streak?`Ты занимаешься ${state.streak} дн. подряд!`:"Начни сегодня — серия начнётся!");
    const bar=$("#homeProgressBar");if(bar)bar.style.width=`${Math.min(100,state.known.length/WORDS.length*100)}%`;
    set("profileName",state.name||"Мой профиль");set("profileLevel",info.name);set("profileWords",state.known.length);set("profileLessons",state.completed);set("profileStreak",state.streak);
    set("profileNext",`${state.xp} XP · до следующего уровня ${Math.max(0,info.next-state.xp)} XP`);
    const pbar=$("#profileBar");if(pbar)pbar.style.width=`${Math.max(0,Math.min(100,(state.xp-info.min)/(info.next-info.min)*100))}%`;
    renderAchievements();
  }
  function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2400)}
  function go(page){$$(".page").forEach(p=>p.classList.toggle("active",p.id===`page-${page}`));$$("[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));const labels={home:"Твоё путешествие начинается здесь",learn:"Карта обучения",dictionary:"Твоя коллекция слов",culture:"Наследие и традиции",profile:"Твой путь",lesson:"Время новых открытий",result:"Урок завершён"};$("#breadcrumb").textContent=labels[page]||"";window.scrollTo({top:0,behavior:"smooth"});if(page==="dictionary")renderDictionary();if(page==="profile")updateStats()}
  function renderLevels(){
    const html=LEVELS.map((l,i)=>{const words=WORDS.filter(w=>w.category===l.category),done=words.filter(w=>state.known.includes(w.id)).length,p=words.length?Math.round(done/words.length*100):0;return `<article class="level-card" data-level="${l.id}"><div class="level-card-head"><div class="level-emoji">${l.icon}</div><span class="tag">${i+1} / 6</span></div><h3>${l.name}</h3><p>${l.desc}</p><div class="level-meta"><span>${words.length} слов</span><b>${p}%</b></div><div class="progress-track"><i style="width:${p}%"></i></div></article>`}).join("");
    $("#levelGrid").innerHTML=html;$("#homeLevels").innerHTML=LEVELS.slice(0,3).map(l=>`<div class="quick-level" data-level="${l.id}"><span class="level-symbol">${l.icon}</span><div><b>${l.name}</b><small>${WORDS.filter(w=>w.category===l.category).length} слов · открыть</small></div></div>`).join("");
  }
  function renderDaily(){const w=WORDS[(new Date().getDate()+new Date().getMonth()*3)%WORDS.length];$("#dailyYakut").textContent=w.yakut;$("#dailyRussian").textContent=w.russian;$("#dailyCategory").textContent=w.category;$("#wordFavorite").textContent=state.favorites.includes(w.id)?"♥":"♡";$("#wordFavorite").dataset.word=w.id;$("#dailyListen").dataset.word=w.id;$("#dailyListen").textContent=w.audio?"▶ Прослушать произношение":"♫ Аудио пока нет"}
  function renderDictionary(){
    const search=($("#dictionarySearch").value||"").trim().toLowerCase(),cat=$("#categoryFilter").value||"all",fav=$("#favoritesOnly").classList.contains("active");
    const list=WORDS.filter(w=>(cat==="all"||w.category===cat)&&(!fav||state.favorites.includes(w.id))&&(!search||w.yakut.toLowerCase().includes(search)||w.russian.toLowerCase().includes(search)));
    $("#dictionaryCount").textContent=`Показано слов: ${list.length} из ${WORDS.length}`;
    $("#dictionaryGrid").innerHTML=list.length?list.map(w=>`<article class="word-card"><div class="word-card-top"><span class="tag">${w.category}</span><button class="round-action fav-word" data-id="${w.id}" aria-label="Избранное">${state.favorites.includes(w.id)?"♥":"♡"}</button></div><h3>${w.yakut}</h3><p>${w.russian}</p>${w.example?`<small>${w.example}</small>`:""}<div class="word-card-actions"><small>${state.known.includes(w.id)?"✓ Изучено":"Новое слово"}</small><button class="speak-word" data-id="${w.id}">${w.audio?"▶ Слушать":"♫ Аудио"}</button></div></article>`).join(""):`<p class="muted">Ничего не найдено. Попробуй изменить запрос или фильтр.</p>`;
  }
  function renderCulture(){$("#cultureGrid").innerHTML=CULTURE.map((c,i)=>`<article class="culture-card" data-culture="${i}"><div class="culture-art">${c.icon}</div><div class="culture-info"><h3>${c.title}</h3><p>${c.text.slice(0,105)}…</p></div></article>`).join("")}
  function renderAchievements(){
    const items=[["🌱","Первый шаг","Получи первые 10 XP",state.xp>=10],["📚","Любознательный","Изучи 5 слов",state.known.length>=5],["🧭","Исследователь","Изучи 10 слов",state.known.length>=10],["🏅","Слово за словом","Изучи 20 слов",state.known.length>=20],["🔥","Не сбавляй темп","Занимайся 3 дня подряд",state.streak>=3],["🎓","Первый урок","Заверши 1 урок",state.completed>=1],["✨","Путь мастера","Набери 500 XP",state.xp>=500],["❄️","Друг Күнчээна","Добавь слово в избранное",state.favorites.length>=1]];
    $("#achievementsGrid").innerHTML=items.map(a=>`<div class="achievement ${a[3]?"unlocked":""}"><span>${a[0]}</span><b>${a[1]}</b><small>${a[2]}</small></div>`).join("");
  }
  function openModal(html){$("#modalContent").innerHTML=html;$("#modalBackdrop").classList.add("open")}
  function closeModal(){$("#modalBackdrop").classList.remove("open")}
  function toggleFavorite(id){id=Number(id);state.favorites=state.favorites.includes(id)?state.favorites.filter(x=>x!==id):[...state.favorites,id];save();renderDaily();renderDictionary();toast(state.favorites.includes(id)?"Добавлено в избранное":"Удалено из избранного")}
  function playWord(id){const w=WORDS.find(x=>x.id===Number(id));if(!w)return;if(!w.audio){toast("Аудиофайл для этого слова ещё не добавлен");return}const audio=new Audio(w.audio);audio.play().catch(()=>toast("Не удалось воспроизвести аудио"))}
  function startLesson(levelId){
    const level=LEVELS.find(l=>l.id===levelId);if(!level)return;let pool=WORDS.filter(w=>w.category===level.category);
    if(pool.length<3)pool=WORDS.filter(w=>w.category===level.category||w.category==="Природа Якутии");
    if(pool.length<3){toast("Для этой темы пока недостаточно слов");return}
    const shuffled=arr=>[...arr].sort(()=>Math.random()-.5);
    const chosen=shuffled(pool).slice(0,Math.min(5,pool.length));
    lesson={level,words:chosen,index:0,correct:0,wrong:0,xp:0,selected:null,answered:false,mode:0,pairs:[],pairLeft:null,pairCount:0,letterPicked:[],letterTiles:[]};
    go("lesson");renderQuestion();
  }
  function setMascot(mood,msg){$("#lessonOwl").style.transform=mood==="happy"?"rotate(5deg) scale(1.04)":mood==="sad"?"rotate(-5deg)":"none";$("#mascotMood").textContent=msg;$("#heroOwl").style.transform=mood==="happy"?"rotate(5deg) scale(1.04)":""}
  function renderQuestion(){
    const w=lesson.words[lesson.index],n=lesson.index+1,total=lesson.words.length;
    lesson.mode=(n-1)%3;lesson.selected=null;lesson.answered=false;lesson.pairLeft=null;lesson.pairCount=0;lesson.letterPicked=[];
    $("#lessonStep").textContent=`Задание ${n} из ${total}`;$("#lessonBar").style.width=`${(n-1)/total*100}%`;$("#lessonXp").textContent=lesson.xp;$("#quizFeedback").textContent="";$("#quizFeedback").className="feedback";$("#checkAnswer").disabled=true;$("#checkAnswer").textContent="Проверить ответ";
    const modes=["ВЫБЕРИ ПЕРЕВОД","НАЙДИ ПАРУ","СОБЕРИ СЛОВО"];$("#quizType").textContent=modes[lesson.mode];$("#quizPrompt").textContent=["Как переводится это слово?","Соедини якутское слово с переводом.","Собери якутское слово из букв."][lesson.mode];setMascot("think","Подумай, у тебя получится!");
    if(lesson.mode===0){
      const distractors=WORDS.filter(x=>x.id!==w.id).sort(()=>Math.random()-.5).slice(0,3);const opts=[w,...distractors].sort(()=>Math.random()-.5);
      $("#quizBody").innerHTML=`<div class="question-word">${w.yakut}</div><div class="answer-list">${opts.map(o=>`<button class="answer-option" data-answer="${o.id}">${o.russian}</button>`).join("")}</div>`;
    } else if(lesson.mode===1){
      const pairWords=[w,...WORDS.filter(x=>x.id!==w.id).sort(()=>Math.random()-.5).slice(0,3)],left=pairWords.map(x=>({id:x.id,label:x.yakut})).sort(()=>Math.random()-.5),right=pairWords.map(x=>({id:x.id,label:x.russian})).sort(()=>Math.random()-.5);
      lesson.pairs=pairWords;$("#quizBody").innerHTML=`<div class="pair-grid">${left.map(x=>`<button class="pair-item" data-pair-side="left" data-id="${x.id}">${x.label}</button>`).join("")}${right.map(x=>`<button class="pair-item" data-pair-side="right" data-id="${x.id}">${x.label}</button>`).join("")}</div><small class="muted">Нажми сначала на якутское слово, затем на его перевод.</small>`;
      $("#checkAnswer").textContent="Проверить пары";
    } else {
      const chars=w.yakut.split("");const tiles=chars.map((c,i)=>({c,i})).sort(()=>Math.random()-.5);lesson.letterTiles=tiles;
      $("#quizBody").innerHTML=`<div class="question-word">${w.russian}</div><div class="letter-answer" id="letterAnswer"></div><div class="letter-bank">${tiles.map((t,i)=>`<button class="letter-chip" data-tile="${i}">${t.c}</button>`).join("")}</div><button class="text-btn" id="clearLetters">Очистить ответ</button>`;
    }
  }
  function chooseAnswer(id,el){if(lesson.answered)return;lesson.selected=Number(id);$$(".answer-option").forEach(b=>b.classList.toggle("selected",b===el));$("#checkAnswer").disabled=false}
  function pairClick(el){if(lesson.answered||el.classList.contains("matched"))return;const side=el.dataset.pairSide;if(side==="left"){lesson.pairLeft=el.dataset.id;$$('[data-pair-side="left"]').forEach(b=>b.classList.toggle("selected",b===el));return}if(!lesson.pairLeft)return;const left=$(`[data-pair-side="left"][data-id="${lesson.pairLeft}"]`);if(Number(lesson.pairLeft)===Number(el.dataset.id)){left.classList.add("matched");el.classList.add("matched");left.classList.remove("selected");lesson.pairCount++;lesson.pairLeft=null;if(lesson.pairCount===4)$("#checkAnswer").disabled=false}else{el.classList.add("wrong");setTimeout(()=>el.classList.remove("wrong"),450);lesson.pairLeft=null;$$('[data-pair-side="left"]').forEach(b=>b.classList.remove("selected"))}}
  function pickTile(i,el){if(lesson.answered||el.disabled)return;lesson.letterPicked.push(i);el.disabled=true;const tile=lesson.letterTiles[i];$("#letterAnswer").insertAdjacentHTML("beforeend",`<button class="letter-chip" data-remove="${lesson.letterPicked.length-1}">${tile.c}</button>`);$("#checkAnswer").disabled=false}
  function clearLetters(){lesson.letterPicked=[];renderQuestionLettersOnly()}
  function renderQuestionLettersOnly(){const w=lesson.words[lesson.index];$("#letterAnswer").innerHTML="";$$(".letter-chip[data-tile]").forEach(b=>b.disabled=false);$("#checkAnswer").disabled=true}
  function submitAnswer(){
    if(!lesson||lesson.answered)return;const w=lesson.words[lesson.index];let correct=false;
    if(lesson.mode===0)correct=lesson.selected===w.id;
    if(lesson.mode===1)correct=lesson.pairCount===4;
    if(lesson.mode===2){const answer=lesson.letterPicked.map(i=>lesson.letterTiles[i].c).join("");correct=answer===w.yakut}
    if(!correct){lesson.wrong++;$("#quizFeedback").textContent="Почти получилось! Попробуй ещё раз — Күнчээн верит в тебя.";$("#quizFeedback").className="feedback bad";setMascot("sad","Не сдавайся, попробуй ещё!");if(lesson.mode===0){$$(".answer-option").forEach(b=>{if(Number(b.dataset.answer)===w.id)b.classList.add("correct");else if(Number(b.dataset.answer)===lesson.selected)b.classList.add("wrong")})}if(lesson.mode===2){/* ответ можно очистить и собрать заново */}return}
    lesson.answered=true;lesson.correct++;state.known=state.known.includes(w.id)?state.known:[...state.known,w.id];
    if(!state.rewarded.includes(w.id)){state.rewarded.push(w.id);state.xp+=10;lesson.xp+=10;$("#lessonXp").textContent=lesson.xp;toast("+10 XP · Отличная работа!")}else toast("Верно! Это слово уже приносило XP");
    save();$("#quizFeedback").textContent="Правильно! Ты отлично справился.";$("#quizFeedback").className="feedback good";setMascot("happy","Билигин, сөп! Верно!");$("#checkAnswer").disabled=false;$("#checkAnswer").textContent=lesson.index===lesson.words.length-1?"Завершить урок":"Следующее задание →";
    if(lesson.mode===0)$$(".answer-option").forEach(b=>{b.disabled=true;if(Number(b.dataset.answer)===w.id)b.classList.add("correct")});
  }
  function nextQuestion(){if(!lesson)return;if(!lesson.answered){submitAnswer();return}if(lesson.index<lesson.words.length-1){lesson.index++;renderQuestion()}else finishLesson()}
  function finishLesson(){state.completed++;state.lessonRuns++;save();$("#resultCorrect").textContent=lesson.correct;$("#resultWrong").textContent=lesson.wrong;$("#resultXp").textContent=`+${lesson.xp}`;$("#lessonBar").style.width="100%";go("result");}
  function showCulture(i){const c=CULTURE[i];openModal(`<div class="modal-art">${c.icon}</div><span class="eyebrow">КУЛЬТУРА САХА</span><h2>${c.title}</h2><p>${c.text}</p><b>${c.fact}</b>`)}
  function init(){
    recordVisit();
    const cats=[...new Set(WORDS.map(w=>w.category))];$("#categoryFilter").innerHTML='<option value="all">Все темы</option>'+cats.map(c=>`<option value="${c}">${c}</option>`).join("");
    document.body.classList.toggle("dark",state.theme==="dark");
    renderLevels();renderDaily();renderDictionary();renderCulture();updateStats();
    if(!state.name)$("#welcomeOverlay").classList.add("show");
    document.addEventListener("click",e=>{
      const page=e.target.closest("[data-page]");if(page){go(page.dataset.page);return}
      const dest=e.target.closest("[data-go]");if(dest){go(dest.dataset.go);return}
      const lvl=e.target.closest("[data-level]");if(lvl){startLesson(lvl.dataset.level);return}
      const fav=e.target.closest(".fav-word");if(fav){toggleFavorite(fav.dataset.id);return}
      const answer=e.target.closest(".answer-option");if(answer){chooseAnswer(answer.dataset.answer,answer);return}
      const pair=e.target.closest(".pair-item");if(pair){pairClick(pair);return}
      const tile=e.target.closest(".letter-chip[data-tile]");if(tile){pickTile(Number(tile.dataset.tile),tile);return}
      if(e.target.closest("#clearLetters")&&lesson?.mode===2){lesson.letterPicked=[];renderQuestionLettersOnly();return}
      const remove=e.target.closest(".letter-chip[data-remove]");if(remove&&lesson){lesson.letterPicked.splice(Number(remove.dataset.remove),1);renderQuestionLettersOnly();lesson.letterPicked.forEach(i=>{const b=$(`[data-tile="${i}"]`);if(b)b.disabled=true;$("#letterAnswer").insertAdjacentHTML("beforeend",`<button class="letter-chip">${lesson.letterTiles[i].c}</button>`)});return}
      const culture=e.target.closest("[data-culture]");if(culture){showCulture(Number(culture.dataset.culture));return}
      const speak=e.target.closest(".speak-word");if(speak){playWord(speak.dataset.id);return}
    });
    $("#checkAnswer").addEventListener("click",()=>{if(lesson?.answered)nextQuestion();else submitAnswer()});
    $("#exitLesson").addEventListener("click",()=>{if(confirm("Выйти из урока? Текущий результат этого урока не будет засчитан.")){lesson=null;go("learn")}});
    $("#dictionarySearch").addEventListener("input",renderDictionary);$("#categoryFilter").addEventListener("change",renderDictionary);
    $("#favoritesOnly").addEventListener("click",e=>{e.currentTarget.classList.toggle("active");renderDictionary()});
    $("#wordFavorite").addEventListener("click",e=>toggleFavorite(e.currentTarget.dataset.word));
    $("#dailyListen").addEventListener("click",e=>playWord(e.currentTarget.dataset.word));
    $("#themeToggle").addEventListener("click",toggleTheme);$("#topTheme").addEventListener("click",toggleTheme);
    $("#changeName").addEventListener("click",()=>{const name=prompt("Как тебя зовут?",state.name||"");if(name&&name.trim()){state.name=name.trim().slice(0,24);save();toast("Имя обновлено")}});
    $("#resetProgress").addEventListener("click",()=>{if(confirm("Точно сбросить весь прогресс, XP, серию и избранное? Это действие нельзя отменить.")){state=defaultState();save();renderLevels();renderDaily();renderDictionary();toast("Прогресс сброшен");go("home");$("#welcomeOverlay").classList.add("show")}});
    $("#welcomeStart").addEventListener("click",()=>{const name=$("#welcomeName").value.trim();if(!name){$("#welcomeName").focus();return}state.name=name.slice(0,24);save();$("#welcomeOverlay").classList.remove("show");toast(`Сәләм, ${state.name}! Начинаем!`)});
    $("#closeModal").addEventListener("click",closeModal);$("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal()});
    $("#repeatLesson").addEventListener("click",()=>startLesson(lesson.level.id));
    $("#welcomeName").addEventListener("keydown",e=>{if(e.key==="Enter")$("#welcomeStart").click()});
  }
  function toggleTheme(){state.theme=state.theme==="dark"?"light":"dark";document.body.classList.toggle("dark",state.theme==="dark");save()}
  document.addEventListener("DOMContentLoaded",init);
})();