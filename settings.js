function setPugPhoto(photo){
 const previous=data.pugPhoto;
 try{
   if(photo) data.pugPhoto=photo; else delete data.pugPhoto;
   save();
 }catch{
   if(previous) data.pugPhoto=previous; else delete data.pugPhoto;
   notice("Não foi possível guardar a imagem. Verifica o espaço disponível.");
   return;
 }
 render();
 notice(photo?"Imagem do Pug guardada.":"Ilustração original reposta.");
}
function settingChoices(label,opts,value,fn,style=""){
 const control=select(opts,value);
 control.onchange=()=>{fn(control.selectedIndex);save();render()};
 return labeledControl(label,pills(control,undefined,style));
}
function settings(){
 const name=input("text",data.name,40),file=input("file");
 file.accept=".json,application/json";file.hidden=true;
 file.onchange=async()=>{
   try {
     const selected=file.files[0];
     if(!selected)return;
     if(selected.size>5*1024*1024)throw Error();
     const copy=JSON.parse(await selected.text());
     if(!validBackup(copy))throw Error();
     sheet("Substituir os dados atuais?",panel("sage",el("strong","",selected.name),el("small","","Ficheiro válido")),
       txt("A cópia tem "+copy.tasks.length+" tarefas e "+copy.habits.length+" hábitos. Os dados neste iPhone serão substituídos."),
       btn("Substituir dados",()=>{
         Object.assign(copy,{focusRunning:false,focusFinished:false,isBreak:false,focusRemaining:1500,focusMinutes:25,trainingEnd:0});
         const previous=data;data=copy;
         try{save(true)}catch{data=previous;alert("Não foi possível guardar a cópia neste iPhone.");return}
         closeSheet();render();notice("Cópia importada.");
       },"danger full-width"),btn("Cancelar",closeSheet,"full-width"));
   }catch{alert("Não foi possível importar esta cópia. Verifica o formato, o conteúdo e o limite de 5 MB.")}
   finally{file.value=""}
 };
 function changeName(){
   name.required=true;
   sheet("Nome do Pug",form([field("Nome",name)],()=>{
     if(!name.value.trim())return name.focus();
     data.name=name.value.trim();save();closeSheet();render();
   }));
 }
 function changePhoto(camera){
   if(!native("photo",{mode:"pug",camera}))notice("Abre a aplicação no iPhone para escolher a imagem.");
 }
 page.append(card(el("div","pet-profile",el("div","pet-avatar",pug()),el("div","feature-text",
   heading((data.accessory||"")+" "+data.name),txt("Juntos há "+(Math.max(0,dayNum(today())-dayNum(data.created))+1)+" dias.")),
   iconButton("pen","Mudar nome",changeName)),row(btn("Fototeca",()=>changePhoto(false),"compact"),
   btn("Câmara",()=>changePhoto(true),"compact"),
   validPugPhoto(data.pugPhoto)?btn("Repor ilustração original",()=>setPugPhoto(null),"compact"):null)),
   heading("Personalização"),card(
     settingChoices("Aparência do Pug",["Original","Cinzento","Tom quente"],data.appearance||0,i=>data.appearance=i),
     settingChoices("Acessório",["Sem adorno","Estrela ★","Coração ♥"],["","★","♥"].indexOf(data.accessory||""),i=>data.accessory=["","★","♥"][i]),
     settingChoices("Tema",["Verde sálvia","Pêssego","Lavanda"],data.theme||0,i=>data.theme=i,"theme-pills"),
     settingChoices("Modo",["Claro","Escuro"],data.dark?1:0,i=>data.dark=!!i)),
   heading("Voz e alarmes"),card(
     toggleField("Ler lembretes em voz alta","O Pug lê o texto do lembrete",data.speechEnabled!==false,v=>{data.speechEnabled=v;save(true)}),
     settingChoices("Idioma da voz",["Portugal","Brasil"],data.voiceLocale==="pt-BR"?1:0,i=>{data.voiceLocale=i?"pt-BR":"pt-PT";reschedule()}),
     btn("Ouvir exemplo",()=>{if(!native("speak",{text:"Está na hora da tua tarefa.",locale:data.voiceLocale||"pt-PT"}))notice("A voz está disponível na app para iPhone.")}),
     feature("Alarmes","Verifica a autorização no iPhone","bell","sage",diagnoseAlarms)),
   heading("Cópia de segurança"),card(txt("Os teus dados ficam neste iPhone. Podes guardar uma cópia JSON e importá-la mais tarde."),
     formPair(btn("Exportar JSON",exportBackup,"primary"),btn("Importar JSON",()=>file.click())),file));
}
function exportBackup(){let json=JSON.stringify(data,null,2);if(native("export",{json}))return;let u=URL.createObjectURL(new Blob([json],{type:"application/json"})),a=el("a");a.href=u;a.download="PugPlanner-"+today()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
const weatherKey="pt.pugplanner.weather";let cache=JSON.parse(localStorage.getItem(weatherKey)||"null"),weatherBusy=false,lastAttempt=0,weatherError="";
function weatherDescription(code){return code===0?"Céu limpo":code<=3?"Céu com nuvens":code<=48?"Nevoeiro":code<=57?"Chuviscos":code<=67?"Chuva":code<=77?"Neve":code<=82?"Aguaceiros":code<=86?"Aguaceiros de neve":"Trovoada"}
async function getJSON(url){const r=await fetch(url,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error();return r.json()}
async function updateWeather(place){if(weatherBusy)return;weatherBusy=true;lastAttempt=Date.now();weatherError="";try{let j=await getJSON("https://api.open-meteo.com/v1/forecast?latitude="+encodeURIComponent(place.latitude)+"&longitude="+encodeURIComponent(place.longitude)+"&current=temperature_2m,weather_code");cache={city:place.name,temp:j.current.temperature_2m,code:j.current.weather_code,when:Date.now()};localStorage.setItem(weatherKey,JSON.stringify(cache))}catch{weatherError="Não foi possível atualizar."}finally{weatherBusy=false;if(tab==="Hoje"&&!dialog.open)render()}}
function citySheet(){
 const place=data.weatherPlace,current=cache&&cache.city===place?.name;
 const inputCity=input("search",place?.name||""),results=el("div","feature-list");
 inputCity.placeholder="Pesquisar cidade";
 sheet("Cidade da meteorologia",form([field("Cidade",inputCity)],async()=>{
   if(!inputCity.value.trim())return;
   results.replaceChildren(el("p","empty","A procurar…"));
   try{
     const found=await getJSON("https://geocoding-api.open-meteo.com/v1/search?count=8&language=pt&name="+encodeURIComponent(inputCity.value));
     results.replaceChildren(...(found.results||[]).map(p=>feature(p.name,[p.admin1,p.country].filter(Boolean).join(", "),"sun","sage",()=>{
       data.weatherPlace={name:p.name,latitude:p.latitude,longitude:p.longitude};
       save();closeSheet();cache=null;lastAttempt=0;render();
     })));
     if(!found.results?.length)results.append(el("p","empty","Cidade não encontrada."));
   }catch{results.replaceChildren(el("p","empty","Pesquisa indisponível. Tenta novamente."))}
 },"Procurar"),results,place?card(
   el("strong","",current?Math.round(cache.temp)+" °C · "+weatherDescription(cache.code)+" · "+place.name:place.name),
   current?txt("Atualizado em "+new Date(cache.when).toLocaleString("pt-PT")+(Date.now()-cache.when>3600000?" · Dados anteriores":"")):null,
   formPair(btn("Atualizar agora",async()=>{await updateWeather(place);if(dialog.open&&dialog.getAttribute("aria-label")==="Cidade da meteorologia")citySheet()},"primary"),
     link("Open-Meteo","https://open-meteo.com/")),weatherError?txt(weatherError):null):null);
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden){tick();reschedule()}});
window.addEventListener("load",()=>{reschedule();native("ready")});
