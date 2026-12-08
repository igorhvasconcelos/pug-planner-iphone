function panel(tone,...items) {
 const result=card(...items);
 result.dataset.tone=tone;
 return result;
}
function tabIcon(index) {
 const icon=el("canvas","nav-icon");
 icon.width=48;icon.height=48;icon.setAttribute("aria-hidden","true");
 const g=icon.getContext("2d");g.scale(2,2);
 const shapes=[
   "M3 10 L12 2 L21 10 M5 9 V21 H10 V15 H14 V21 H19 V9",
   "M3 8 Q3 5 6 5 H18 Q21 5 21 8 V19 Q21 22 18 22 H6 Q3 22 3 19 Z M3 10 H21 M8 2 V7 M16 2 V7",
   "M12 21 C8 17 2 13 2 8 C2 2 9 1 12 6 C15 1 22 2 22 8 C22 13 16 17 12 21 Z",
   "M7 12 H17 M4 7 Q4 6 5 6 H6 Q7 6 7 7 V17 Q7 18 6 18 H5 Q4 18 4 17 Z M17 7 Q17 6 18 6 H19 Q20 6 20 7 V17 Q20 18 19 18 H18 Q17 18 17 17 Z M2 9 V15 M22 9 V15",
   "M4 6 Q4 3 7 3 H17 Q20 3 20 6 V18 Q20 21 17 21 H7 Q4 21 4 18 Z M8 3 V21 M11 9 H17 M11 13 H16",
   null,"M5 20 V13 M12 20 V5 M19 20 V9","M22 12 A10 10 0 1 1 2 12 A10 10 0 1 1 22 12 M17 12 A5 5 0 1 1 7 12 A5 5 0 1 1 17 12",null
 ];
 if(shapes[index]){
   g.lineWidth=1.7;g.lineCap="round";g.lineJoin="round";
   g.stroke(new Path2D(shapes[index]));
 }else{
   for(const [x,y,w,h] of [[7,12,10,10],[2,7,5,6],[7,2,4,7],[13,2,4,7],[18,7,5,6]]){
     g.beginPath();g.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2);g.fill();
   }
 }
 return icon;
}
function poseGallery(poses,title){
 const ordered=poses.length>1;
 return el("div","stack exercise-poses",el("strong","","Posição do exercício"),el("div","pose-grid",...poses.map((pose,i)=>{
   const caption=ordered?"Posição "+(i+1):pose.kind==="photo"?"Fotografia":"Ilustração";
   const img=el("img");
   img.src=pose.file;
   img.alt=title+" · "+caption.toLowerCase();
   return el("figure","pose-image",img,el("figcaption","sub",caption));
 })),txt(poses[0].credit),poses[0].notice?txt(poses[0].notice):null);
}
function shortDemo(clip,title,poses=[]){
 const fallback=()=>poses.length?poseGallery(poses,title):txt("Não foi possível carregar a demonstração.");
 if(!clip||clip.seconds<=0||clip.seconds>20)return fallback();
 const player=el("video","exercise-video");
 player.controls=true;player.playsInline=true;player.preload="metadata";
 player.setAttribute("aria-label","Demonstração de "+title);
 const box=el("div","stack",player,txt("Demonstração · "+Math.ceil(clip.seconds)+" s"),
   clip.credit==="Exercise video by Your Move"?link(clip.credit,"https://ymove.app/"):txt(clip.credit),
   clip.notice?txt(clip.notice):null,
   poses.length?el("details","","",el("summary","","Ver imagens"),poseGallery(poses,title)):null);
 player.addEventListener("error",()=>box.replaceChildren(fallback()),{once:true});
 player.addEventListener("loadedmetadata",()=>{
   if(!Number.isFinite(player.duration)||player.duration<=0||player.duration>20){player.pause();box.replaceChildren(fallback())}
 });
 player.src=clip.file;
 return box;
}
function workout(sectionName,date=today(),group="") {
 section=sectionName;
 if(sectionName!=="plan")lastCatalogSection=sectionName;
 trainingDay=date;
 query="";
 filters=group?{group}:{};
 go("Treinos");
}
function fitness(){
 page.append(heading("Os teus treinos"),btn("＋ Treino de hoje",()=>workout("plan"),"primary full-width"),
   btn("Treinos guardados",savedWorkouts,"full-width"),
   heading("Catálogo de treinos"),el("div","shortcuts",
     shortcut("Musculação","Exercícios","weight","sand",()=>workout("strength")),
     shortcut("Alongar","Alongamentos","leaf","sage",()=>workout("stretch")),
     shortcut("Pilates","Exercícios","clock","lilac",()=>workout("pilates"))),
   heading("Treino sem ginásio"),row(...["Corrida","Tai Chi","Calistenia","Caminhada","Ciclismo"].map(g=>
     btn(g,()=>workout("outdoor",today(),g),"compact"))),
   el("div","feature-list",feature("Abrir catálogo completo","Exercícios sem ginásio","leaf","sage",()=>workout("outdoor"))),
   card(feature("Calorias dos alimentos","Pesquisa um alimento ou começa com uma fotografia","camera","clay",()=>go("Calorias dos alimentos")),
     btn("Abrir calculadora",()=>go("Calorias dos alimentos"),"gold full-width")));
}
function savedWorkouts(){
 const saved=Object.keys(data.workouts||{}).filter(d=>data.workouts[d]?.length).sort().reverse();
 sheet("Treinos guardados",txt("Escolhe uma data com treino."),
   saved.length?el("div","feature-list",...saved.map(d=>feature(dateWords(d),data.workouts[d].length+" exercícios",
     "weight","sage",()=>{closeSheet();workout("plan",d)}))):txt("Ainda não tens treinos guardados."));
}
function normalized(s){return String(s).normalize("NFD").replace(/\p{M}/gu,"").toLowerCase()}
const recipeCategories=["Sem categoria","Tradicional","Saudável"];
function recipes(){
 const search=input("search"),category=select(["Todas",...recipeCategories],0),saved=el("div","feature-list"),sites=el("div","feature-list"),sitesTitle=heading("Procurar fora da app");
 function update(){
   const q=search.value.trim(),cat=category.selectedIndex-1,terms=[q||"receitas",cat>0?recipeCategories[cat].toLowerCase():""].filter(Boolean).join(" ");
   sitesTitle.textContent=q?"Procurar «"+q+"» fora da app":"Procurar fora da app";
   sites.replaceChildren(link("YouTube","https://www.youtube.com/results?search_query="+encodeURIComponent((q?"receita ":"")+terms+" português")),
     link("Teleculinária","https://teleculinaria.pt/?s="+encodeURIComponent(terms)),link("Cozinha Continente","https://cozinha.continente.pt/pesquisa?search="+encodeURIComponent(terms)));
   const list=Object.values(data.recipes||{}).filter(r=>map(r)&&(cat<0||r.category===cat)&&normalized(r.title+" "+r.ingredients).includes(normalized(q))).sort((a,b)=>b.updated-a.updated);
   saved.replaceChildren(...(list.length?list.map(r=>feature(r.title,recipeCategories[r.category]||recipeCategories[0],"book",r.category===2?"sage":"clay",()=>recipeEditor(r))):[txt("Nenhuma receita encontrada.")]));
 }
 search.oninput=category.onchange=update;
 search.placeholder="Pesquisar receita";
 page.append(field("Pesquisar receita",search),labeledControl("Categoria",pills(category,undefined,"chips")),saved,sitesTitle,sites,
   formPair(btn("＋ Nova receita",()=>recipeEditor(),"primary"),btn("De imagem",()=>pickImage("recipe"))));
 update();
}
function recipeEditor(r={},source=""){
 const title=input("text",r.title||"",160), ingredients=area(r.ingredients||"",12000), preparation=area(r.preparation||"",12000), category=select(recipeCategories,r.category||0);
 title.required=true;
 sheet(r.id?"Editar receita":source?"Rever receita":"Nova receita",source?panel("sand",txt("Revê o texto reconhecido e separa os ingredientes da preparação.")):null,
   form([field("Nome da receita",title),labeledControl("Categoria",pills(category)),
     source&&ingredients.value.trim()?ingredientReview(ingredients):field("Ingredientes",ingredients),field("Preparação",preparation)],()=>{
     if(!title.value.trim())return;
     const id=r.id||crypto.randomUUID();
     (data.recipes??={})[id]={id,title:title.value.trim(),ingredients:ingredients.value,preparation:preparation.value,category:category.selectedIndex,updated:Date.now()};
     save();closeSheet();go("Receitas");
   },source?"Guardar receita":"Guardar"),r.id?btn("Eliminar receita",()=>{if(confirm("Eliminar esta receita?")){delete data.recipes[r.id];save();closeSheet();render()}},"danger full-width"):null);
}
function ingredientReview(text) {
 const entries=el("div","feature-list");
 const ingredients=text.value.split("\n").filter(value=>value.trim());
 function update(){
   text.value=Array.from(entries.querySelectorAll("input"),control=>control.value.trim()).filter(Boolean).join("\n");
 }
 function add(value=""){
   const control=input("text",value,12000);
   const entry=el("div","ingredient-row",control,btn("×",()=>{entry.remove();update()},"sheet-close"));
   const remove=entry.querySelector("button");
   remove.setAttribute("aria-label","Retirar ingrediente");
   control.setAttribute("aria-label","Ingrediente");
   control.oninput=update;
   entries.append(entry);
   return control;
 }
 ingredients.forEach(add);
 text.hidden=true;
 return el("div","stack",heading("Ingredientes identificados"),text,entries,
   btn("＋ Adicionar ingrediente",()=>add().focus(),"full-width"));
}
function pickImage(mode){
 sheet("Escolher imagem",el("div","form-pair",...["Fototeca","Câmara"].map((label,i)=>shortcut(label,"",i?"camera":"photo",i?"lilac":"sage",()=>{
   if(!native("photo",{mode,camera:!!i})){notice("Abre a aplicação no iPhone para escolher a imagem.");return}
   closeSheet();
 }))));
}
let meal=[];
function food(initial="",suggestedEnergy=null){
 const q=input("search",initial),g=num(100,1,10000),energy=num(suggestedEnergy??0,0,1000),unit=select(["g","ml"],0),results=el("div","stack"),entries=el("div","meal-entries"),estimate=el("strong","kcal-result"),total=el("strong","meal-total");
 energy.step="any";g.step="any";
 const kcal=()=>Math.round(Number(energy.value)*Number(g.value)/100);
 function drawMeal(){
   total.textContent=meal.reduce((sum,item)=>sum+item.kcal,0)+" kcal no total";
   entries.replaceChildren(...meal.map((item,i)=>row(txt(item.title+" · "+item.portion+" · "+item.kcal+" kcal"),btn("Remover",()=>{meal.splice(i,1);drawMeal()}))));
 }
 function list(){
   const matches=CONTENT.foods.filter(f=>normalized(f.name).includes(normalized(q.value.trim())));
   results.replaceChildren(...(matches.length?matches.map(f=>btn(f.name+" · "+f.kcal+" kcal / 100 g",()=>{
     q.value=f.name;energy.value=f.kcal;unit.selectedIndex=0;list();
   })):[txt("Nenhum alimento coincide. Experimenta outro nome.")]));
   estimate.textContent=kcal()+" kcal na porção";
 }
 q.oninput=g.oninput=energy.oninput=list;
 const choose=(camera)=>{if(!native("photo",{mode:"food",camera}))notice("Abre a aplicação no iPhone para escolher a imagem.")};
 page.append(panel("lilac",el("strong","","Usar uma imagem"),
   formPair(btn("Fotografar",()=>choose(true),"primary"),btn("Galeria",()=>choose(false))),
   txt("Fotografa um alimento de cada vez ou o rótulo nutricional.")),
   heading("Alimento e porção"),form([field("Nome do alimento",q),
     formPair(field("Energia (kcal por 100 g ou 100 ml)",energy),field("Quantidade da porção",g)),field("Unidade",unit),estimate],()=>{
     if(!q.value.trim()){q.focus();return}
     meal.push({title:q.value.trim(),portion:g.value+" "+unit.options[unit.selectedIndex].text,kcal:kcal()});drawMeal();
   },"Adicionar à refeição"),el("details","card catalog-food",el("summary","","Pesquisar no catálogo"),results),
   heading("Refeição"),card(entries,total),txt("Fonte: INSA / PortFIR · v7.1"));
 list();drawMeal();
}
let petKind="pet",petDay=today(),vaccineDraft=null;
const petFields=[["name","Nome do pet"],["species","Espécie e raça"],["chip","Número do microchip"],["clinic","Veterinário ou clínica"],["phone","Contacto da clínica"],["notes","Alergias, medicação e notas importantes"]];
function pets(){
 const key=petKind,dog=key==="pet",pet=(data[key]??={}),profile=(pet.profile??={}),routine=(pet.routine??={}),vaccines=(pet.vaccines??=[]);
 const labels=dog?["Dar a refeição","Renovar a água","Passear ou brincar","Fazer os cuidados de higiene"]:["Dar a refeição","Renovar a água","Brincar ou explorar","Limpar a caixa de areia"];
 page.append(el("div","pet-switch",...[["pet","Meu pug"],["cat","Meu cat"]].map(([k,label])=>btn(label,()=>{petKind=k;render()},k===key?"selected":""))),
   el("section","card pet-profile",el("div","pet-avatar",dog?pug():glyph("paw")),el("div","feature-text",heading(profile.name||(dog?"Meu pug":"Meu cat")),profile.species?txt(profile.species):null,profile.clinic?el("small","",profile.clinic):null),btn("Editar perfil",()=>{
     const fields=petFields.map(([k,label])=>[k,label,k==="notes"?area(profile[k]||"",5000):input("text",profile[k]||"",160)]);
     openSheet("Editar perfil",[form(fields.map(([,label,i])=>field(label,i)),()=>{for(const [k,,i] of fields)profile[k]=i.value;save();closeSheet();render()})],{subtitle:profile.name||(dog?"Meu pug":"Meu cat")});
   })),
   heading("Rotina de cuidados"),el("section","card pet-routine",dayPicker(petDay,v=>{petDay=v;render()}),...labels.map((label,i)=>{
     const flag=1<<i,done=!!(routine[petDay]&flag),b=btn((done?"✓ ":"○ ")+label,()=>{routine[petDay]=(routine[petDay]||0)^flag;save();render()},done?"selected":"");
     b.setAttribute("aria-pressed",done);return b;
   })),
   el("div","row spread",heading("Vacinas"),btn("＋ Adicionar",()=>vaccineEditor(pet,{}),"compact")),vaccines.length?el("div","feature-list",...vaccines.map(v=>feature(v.title,[v.date,v.next?"Próxima: "+v.next:""].filter(Boolean).join(" · "),"pen","sand",()=>vaccineEditor(pet,v)))):card(txt("Sem vacinas registadas.")),
   el("div","feature-list",
     feature("Melhores comportamentos","Instruções escritas","paw","lilac",()=>showPetCare("lessons")),
     feature("Dicas de cuidado","Saúde, higiene e rotina","leaf","clay",()=>showPetCare("tips"))));
}

function showPetCare(target){
 go("Comportamentos");
 if(target==="tips")$("#pet-tips").scrollIntoView();
}
function petCare(){
 const dog=petKind==="pet";
 function accordion([title,description],i){
   const section=el("details","practice",el("summary","feature",el("span","feature-icon",glyph(i?"leaf":"paw")),
     el("strong","",title),el("span","feature-arrow",glyph("arrow"))),txt(description));
   section.dataset.tone=["lilac","sage","sand","clay"][i%4];
   return section;
 }
 const lessons=CONTENT.petLessons.slice(dog?0:3,dog?3:5).map(accordion);
 const tips=CONTENT.petTips.slice(dog?0:16,dog?16:27).map(accordion);
 lessons[0].open=true;
 const tipTitle=heading("Dicas de cuidado");
 tipTitle.id="pet-tips";
 page.append(heading("Melhores comportamentos"),el("div","feature-list",...lessons),tipTitle,
   el("div","feature-list pet-tips",...tips));
}
function vaccineEditor(pet,v,original=v){
 vaccineDraft={pet,v,original};
 const fields=[["title","Vacina","text"],["date","Data da vacina","date"],["next","Próxima dose","date"],["lot","Lote","text"],["clinic","Clínica","text"],["notes","Notas","text"]].map(([k,label,type])=>[k,label,input(type,v[k]||"",k==="notes"?5000:160)]);
 fields[0][2].required=true;
 const photo=typeof v.photo==="string"&&/^[A-Za-z0-9+/=\r\n]+$/.test(v.photo)?el("img","record-photo"):null;
 if(photo){photo.src="data:image/jpeg;base64,"+v.photo;photo.alt="Fotografia do boletim de vacinação"}
const fieldsByKey=Object.fromEntries(fields.map(([key,label,control])=>[key,field(label,control)]));
 const cameraButtons=formPair(...["Câmara","Fototeca"].map((label,index)=>btn(label,()=>{
   for(const [key,,control] of fields)vaccineDraft.v={...vaccineDraft.v,[key]:control.value};
   if(native("photo",{mode:"vaccine",camera:!index}))closeSheet();
   else notice("Abre a aplicação no iPhone para escolher a imagem.");
 })));
 sheet("Registo de vacina",form([fieldsByKey.title,formPair(fieldsByKey.date,fieldsByKey.next),
   formPair(fieldsByKey.lot,fieldsByKey.clinic),fieldsByKey.notes,heading("Boletim de vacinação"),
   photo||el("div","boletim-placeholder","Fotografia do boletim"),cameraButtons],()=>{
   const title=fields[0][2].value.trim();if(!title)return;
   const record={...v,id:original.id||crypto.randomUUID(),...Object.fromEntries(fields.map(([k,,i])=>[k,i.value.trim()]))};
   const index=pet.vaccines.indexOf(original);
   if(index<0)pet.vaccines.push(record);else pet.vaccines[index]=record;
   save();closeSheet();render();
 }),original.id?btn("Eliminar registo",()=>{if(confirm("Eliminar este registo de vacina?")){pet.vaccines=pet.vaccines.filter(x=>x!==original);save();closeSheet();render()}},"danger full-width"):null);
}
function recipeFromText(result){
 const [title="",...lines]=result.trim().split(/\r?\n/);
 const ingredients=[],preparation=[];
 let target=ingredients;
 for(const line of lines){
   const plain=normalized(line).trim();
   const section=plain.match(/^(ingredientes|modo de preparacao|modo de preparo|preparacao|preparo|instrucoes|passo a passo)\b/);
   if(section){
     target=section[1]==="ingredientes"?ingredients:preparation;
     const rest=line.trim().slice(section[0].length).replace(/^[:\s–-]+/,"");
     if(rest)target.push(rest);
   }else if(line.trim())target.push(line.trim());
 }
 return {title:title.replace(/^receita\s*:\s*/i,"").slice(0,160),ingredients:ingredients.join("\n"),preparation:preparation.join("\n")};
}
window.mediaResult=(kind,result)=>{
 if(kind==="pug"){
   if(validPugPhoto(result))setPugPhoto(result);
   else notice("Não foi possível abrir a imagem do Pug.");
 }else if(kind==="recipe"){
   recipeEditor(recipeFromText(result),result);
 }else if(kind==="vaccine"&&vaccineDraft){
   const {pet,v,original}=vaccineDraft;vaccineEditor(pet,{...v,photo:result},original);
 }else if(kind==="food"){
   let {labels:rawLabels,text}=JSON.parse(result);
   const label=text.match(/(?:100\s*(?:g|ml)[\s\S]{0,160}?)(\d{1,4}(?:[.,]\d+)?)\s*kcal/i);
   const foods={avocado:"Abacate",rice:"Arroz",apple:"Maçã",banana:"Banana",orange:"Laranja",bread:"Pão",pizza:"Pizza",hamburger:"Hambúrguer",pasta:"Massa",egg:"Ovo",chicken:"Frango",salmon:"Salmão",tuna:"Atum",potato:"Batata",carrot:"Cenoura",tomato:"Tomate",strawberry:"Morango",cheese:"Queijo",chocolate:"Chocolate",cookie:"Bolacha",soup:"Sopa",broccoli:"Brócolos",grape:"Uva",sushi:"Sushi"};
   const labels=rawLabels.toLowerCase().split(/[^a-z]+/);
   const suggestions=[...new Set(labels.map(label=>foods[label]).filter(name=>name&&CONTENT.foods.some(f=>normalized(f.name).includes(normalized(name)))))].slice(0,6);
   go("Calorias dos alimentos");
   sheet("Sugestões da fotografia",txt(suggestions.length||label?"Confirma o alimento e, se fotografaste um rótulo, verifica o valor por 100 g ou 100 ml.":"Não foi possível sugerir um alimento do catálogo."),
     label?btn("Usar "+label[1]+" kcal do rótulo",()=>{closeSheet();page.replaceChildren();food("",Number(label[1].replace(",",".")))}):null,
     ...suggestions.map(s=>btn(s,()=>{closeSheet();page.replaceChildren();food(s)})),
     btn("Pesquisar manualmente",closeSheet));
 }
};
