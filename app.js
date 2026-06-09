
(() => {
"use strict";
const D = window.APP_DATA;
const $ = id => document.getElementById(id);

const state = {
  referenceSystem:"single",
  externalName:"Criada externa", externalAge:"", externalRole:"Criada / servicio doméstico", externalProfile:"", externalNote:"",
  secondaryName:"", secondaryAge:"", secondaryRole:"", secondaryProfile:"", secondaryNote:"", relationship:"serving",
  uniformType:"work", apronType:"work half apron", fabric:"gingham cotton", color:"ivory", hairstyle:"preserve reference hairstyle",
  stockings:"nude sunkissed semi-transparent stockings", uniformCondition:"impeccable pressed uniform", uniformCleanliness:"clean",
  location:"formal dining room", activity:"setting the dining table", moment:"before guests arrive", light:"natural morning light", pets:"none", emotion:"neutral professional",
  shot:"medium shot", format:"portrait 4:5", composition:"centered", narrativeComposition:"normal composition", gazeDirection:"auto gaze",
  camera:"eye level", photoStyle:"documentary photography", visualTreatment:"natural color", domesticRealism:"daily household realism", residenceState:"orderly",
  textOverlay:"none", customOverlayText:"",
  secondaryColor:"auto complementary",
  hosieryDensity:"auto",
  publicationTarget:"none",
  cameraAngle:"eye level",
  lens:"35mm documentary",
  captureType:"professional DSLR"};
window.state = state;

function label(value, list){
  const item = (list || []).find(x => x.value === value);
  return item ? item.label : value;
}
function promptText(list, value){
  const item = (list || []).find(x => x.value === value);
  return item ? (item.prompt || item.label || item.value) : (value || "");
}
function fillSelect(id, list, value){
  const el = $(id);
  if(!el) return;
  const current = value ?? state[id] ?? el.value;
  el.innerHTML = "";
  (list || []).forEach(item => {
    const option = document.createElement("option");
    option.value = item.value;
    option.textContent = item.label || item.value;
    el.appendChild(option);
  });
  if((list || []).some(x => x.value === current)) el.value = current;
  else if(el.options.length) el.selectedIndex = 0;
  state[id] = el.value;
}
function sync(){
  Object.keys(state).forEach(k => {
    const el = $(k);
    if(el) state[k] = el.value;
  });
}
function hydrate(){
  Object.keys(state).forEach(k => {
    const el = $(k);
    if(el) el.value = state[k];
  });
  updateAprons();
  updateActivities();
  Object.keys(state).forEach(k => {
    const el = $(k);
    if(el && state[k] !== undefined) el.value = state[k];
  });
  updateSecondary();
  refreshPresetList();
}
function updateAprons(){
  fillSelect("apronType", D.apronsByUniform[state.uniformType] || [], state.apronType);
}
function updateActivities(){
  fillSelect("activity", D.sceneActivities[state.location] || [], state.activity);
}
function updateSecondary(){
  const box = $("secondaryBox");
  if(box) box.style.display = state.referenceSystem === "double" ? "block" : "none";
}

function selectedActivityIsPassive(){
  const a = (state.activity || "").toLowerCase();
  const e = (state.emotion || "").toLowerCase();
  return ["standing upright","hands folded","waiting","receiving instructions","being scolded","under supervision","insecure"].some(x => a.includes(x) || e.includes(x));
}
function activityContext(){
  if(selectedActivityIsPassive()){
    return {
      pose:"standing upright with hands folded in front of apron",
      gaze: state.gazeDirection === "auto gaze" ? "looking attentively toward the lady or camera according to scene" : promptText(D.gazeDirections,state.gazeDirection),
      hands:"hands folded in front of apron",
      object:"none",
      action:"waiting for instructions; no task is being performed"
    };
  }
  const a = state.activity.toLowerCase();
  if(a.includes("book")) return {pose:"standing close to shelves",gaze:"looking at books",hands:"holding and placing books",object:"books and shelves",action:"physically interacting with books"};
  if(a.includes("ironing")) return {pose:"standing at ironing station",gaze:"looking at linen",hands:"ironing linens",object:"iron and linen",action:"ironing"};
  if(a.includes("fold")) return {pose:"standing or leaning slightly",gaze:"looking at textile",hands:"folding textiles",object:"textiles",action:"folding"};
  if(a.includes("serv")) return {pose:"formal service posture",gaze:"attentive service gaze",hands:"serving naturally",object:"service object",action:"serving"};
  if(a.includes("flower")) return {pose:"working posture",gaze:"looking at flowers",hands:"arranging or cutting flowers",object:"flowers",action:"floral work"};
  if(a.includes("dog") || a.includes("Coco")) return {pose:"walking or crouching naturally",gaze:"looking at dogs",hands:"holding leash or interacting with dogs",object:"Coco and Lola",action:"pet care"};
  if(a.includes("compost") || a.includes("garbage") || a.includes("recycling")) return {pose:"working posture",gaze:"looking at containers",hands:"handling containers",object:"service-yard containers",action:"waste/service-yard work"};
  return {pose:"natural task posture",gaze:"looking at task",hands:"hands engaged with selected activity",object:"contextual household objects",action:"performing selected activity"};
}

function identityBlock(){
  let text = `PRIMARY CHARACTER:
${state.externalName || "External reference character"}, age ${state.externalAge || "adult"}.
Role: ${state.externalRole || "Criada / servicio doméstico"}.
Identity profile: ${state.externalProfile || "use uploaded reference image"}.
Use the FIRST uploaded image as the exact facial identity reference.
FACE IDENTITY MUST NOT FAIL: preserve facial structure, apparent age, eyes, nose, lips, jawline, cheekbones, skin tone and facial proportions. The same woman must remain recognizable.
GLASSES LOCK: if the reference image contains eyeglasses, the rendered character must also wear eyeglasses. Preserve frame shape, size, colour and style. Do not remove eyeglasses.
Reference note: ${state.externalNote || ""}
${D.specialLocks.eyewearLock}`;
  if(state.referenceSystem === "double"){
    text += `

SECONDARY CHARACTER:
${state.secondaryName || "Secondary external reference"}, age ${state.secondaryAge || "adult"}.
Role: ${state.secondaryRole || "household member"}.
Identity profile: ${state.secondaryProfile || "use second uploaded reference image"}.
Use the SECOND uploaded image as the secondary identity reference.
Relationship: primary character is ${state.relationship} the secondary character.
Secondary note: ${state.secondaryNote || ""}`;
  }
  return text;
}

function hairstyleBlock(){
  return `Selected hairstyle: ${label(state.hairstyle,D.hairstyles)}
${promptText(D.hairstyles,state.hairstyle)}
HAIRSTYLE PRIORITY: selected hairstyle overrides the reference hairstyle unless "Conservar peinado de referencia" is selected. Keep the same face and age, change only hair arrangement.`;
}

function uniformBlock(){
  const isService = state.uniformType === "service";
  const apron = state.apronType;
  let base = `Uniform type: ${isService ? "Uniforme de servicio" : "Uniforme de trabajo"}
Dress colour: ${label(state.color,D.colors)} — ${promptText(D.colors,state.color)}
Selected secondary colour: ${label(state.secondaryColor,D.secondaryColors)} — ${promptText(D.secondaryColors,state.secondaryColor)}
Secondary colour controls collar piping, sleeve piping, bib decorative band and pocket decorative bands where applicable.
Dress fabric: ${label(state.fabric,D.fabrics)} — ${promptText(D.fabrics,state.fabric)}
${state.uniformType === 'service' ? D.specialLocks.serviceFabricLock : ''}

BUTTON LOCK:
Buttons may appear ONLY on the central front placket. No buttons on lapels, collar edges, apron bibs or neckline. All visible buttons fully fastened.
Work uniform: exactly 3 central front dress buttons unless hidden by bib apron.
Service uniform: exactly 4 central front dress buttons, discreet semi-transparent mother-of-pearl.

COLLAR PIPING LOCK:
Piping is applied ONLY to the outer perimeter of the collar. It never continues onto lapels, front opening, neckline or button placket. No pajama-style piping frame.`;

  if(isService){
    base += `

SERVICE UNIFORM LOCK:
Formal domestic-service dress. Straight silhouette only, never A-line, never flared.
ONLY three-quarter sleeves, ending between elbow and wrist, with white cuffs.
Closed white Peter Pan collar with delicate lace edge.
Service apron is white with lace trim, never piping.
Black domestic-service shoes: closed toe, closed heel, plain, low wedge or very low block heel 3–4 cm. Not stiletto, not luxury pump, not evening shoe.
Service colours may be light, medium or dark. Light colours are recommended by default, but dark colours remain available. Do not force black unless explicitly selected.`;
  } else {
    base += `

WORK UNIFORM LOCK:
Practical European domestic-service work dress. Straight silhouette only, never A-line, never flared. Knee-length or slightly below.
Short sleeves only. Sleeve edge contains narrow sewn white piping 3–6 mm, not a cuff, not a wide white band.
White textile housekeeping slip-on shoes: canvas/fabric upper, closed toe, closed heel, no laces, integrated wedge 3–4 cm. Not plastic, not clogs, not medical or chef footwear.`;
  }

  if(apron === "work bib apron"){
    base += `

WORK BIB APRON ABSOLUTE LOCK:
Pure white separate removable bib apron worn over the dress. Never striped, never coloured, never dress fabric.
${D.specialLocks.bibApronNoButtonLock}
${D.specialLocks.mandatoryBibBandLock}
${D.specialLocks.apronLengthLock}
Large rectangular bib, flat upper edge, straight sides, no rounded bib.
Two wide white straps sewn to bib upper corners, passing over shoulders and crossing at back in a clear X.
Wide white waistband sewn to apron body, tied at centre back into an elegant bow.
Exactly two large rectangular patch pockets, separate white fabric pieces stitched on top of apron panel with visible seams and thickness.
Narrow coloured horizontal trim on bib and pocket tops; trim colour matches dress colour; trim is sewn, raised, not printed.
Bib front is clean: no buttons, no snaps, no rivets, no decorative circles, no metallic hardware.`;
  } else if(apron === "work half apron"){
    base += `

WORK HALF APRON ABSOLUTE LOCK:
Pure white half apron. No bib. No pockets. No stripes. No dress fabric.
${D.specialLocks.apronLengthLock}
Separate white waistband and separate white apron panel.
One single continuous inset perimeter piping around the apron panel. Piping colour matches dress colour. It remains parallel to edge, constant distance, continuous even when partly hidden by arms. Sewn fabric trim, not printed.`;
  } else if(apron === "service lace half apron"){
    base += `

SERVICE APRON LOCK:
White formal service half apron with delicate lace trim. No piping. No work-apron construction.`;
  } else {
    base += `

No apron selected. Dress remains fully visible.`;
  }

  base += `

UNIFORM STATE:
${promptText(D.uniformConditions,state.uniformCondition)}
CLEANLINESS:
${promptText(D.uniformCleanliness,state.uniformCleanliness)}
STOCKINGS:
${promptText(D.stockings,state.stockings)}
HOSIERY DENSITY: ${label(state.hosieryDensity,D.hosieryDensities)} — ${promptText(D.hosieryDensities,state.hosieryDensity)}
${D.specialLocks.hosieryColourLock}`;

  return base;
}

function roomLock(){
  if(state.location === "aristocratic library"){
    return `PRIVATE LIBRARY LOCK:
The library is a private family library actively used by the household. Shelves contain a natural mixture of antique leather-bound volumes, twentieth-century hardcovers, contemporary books, modern dust jackets, art books, architecture, travel, biographies, history, gardening, family collections and bound magazines. Books vary in height, colour, age and binding. Include framed photographs, lamps, bronze bookends, small sculptures, boxes, magnifying glasses, fresh flowers, armchairs and reading lamps. Never a museum, archive or only nineteenth-century books.`;
  }
  if(state.location === "staff bathroom"){
    return `STAFF BATHROOM LOCK:
Functional service-area bathroom used by domestic staff inside a private luxury residence. Compact practical room, ceramic sink, simple wall mirror, neutral ceramic tiles, practical lighting, soap dispenser, towel rail or paper towel dispenser, housekeeping supplies visible. Clearly a back-of-house staff facility. NO master bathroom, NO luxury spa bathroom, NO guest bathroom, NO double vanity, NO palace bathroom, NO hotel bathroom.`;
  }
  return "";
}

function styleBlock(){
  const colorBook = state.photoStyle.includes("coloring_book");
  return `Shot: ${label(state.shot,D.shots)} — ${promptText(D.shots,state.shot)}
Format: ${label(state.format,D.formats)} — ${promptText(D.formats,state.format)}
Publication target: ${label(state.publicationTarget,D.publicationTargets)} — ${promptText(D.publicationTargets,state.publicationTarget)}
Composition: ${label(state.composition,D.compositions)}
Narrative composition: ${label(state.narrativeComposition,D.narrativeCompositions)} — ${promptText(D.narrativeCompositions,state.narrativeComposition)}
Gaze direction: ${label(state.gazeDirection,D.gazeDirections)} — ${promptText(D.gazeDirections,state.gazeDirection)}
Camera: ${label(state.camera,D.cameras)}
Camera angle: ${label(state.cameraAngle,D.cameraAngles)} — ${promptText(D.cameraAngles,state.cameraAngle)}
Lens: ${label(state.lens,D.lenses)} — ${promptText(D.lenses,state.lens)}
Capture type: ${label(state.captureType,D.captureTypes)} — ${promptText(D.captureTypes,state.captureType)}
Visual style: ${label(state.photoStyle,D.photoStyles)} — ${promptText(D.photoStyles,state.photoStyle)}
${colorBook ? "COLOR BOOK LOCK: black outlines only on pure white paper. All enclosed areas remain pure white. No grey fill, no colour fill, no shading, no gradients, no hatching, no tonal rendering." : ""}
Visual treatment: ${label(state.visualTreatment,D.visualTreatments)}
Domestic realism: ${label(state.domesticRealism,D.domesticRealism)}
Residence state: ${label(state.residenceState,D.residenceStates)}
Text overlay: ${state.textOverlay === "custom" ? state.customOverlayText : label(state.textOverlay,D.textOverlays)}`;
}

function negativePrompt(){
  return "NO wrong face, NO redesigned face, NO missing glasses if reference has glasses, NO glamour maid, NO sexy maid, NO fetish maid, NO A-line, NO flared skirt, NO evasé, NO open buttons, NO missing buttons, NO extra buttons, NO lapel buttons, NO collar buttons, NO buttons on apron bib, NO pajama, NO nightwear, NO robe, NO nurse uniform, NO medical uniform, NO striped apron, NO pink apron, NO blue apron, NO apron made from dress fabric, NO integrated apron panel, NO rounded bib, NO neck-loop apron, NO halter apron, NO thin apron straps, NO missing apron straps, NO flat printed trim, NO painted piping, NO pockets on half apron, NO missing pockets on work bib apron, NO stiletto service shoes, NO plastic work shoes, NO cats as Coco or Lola, NO wrong dog breed, NO blue smoke stockings, NO grey fill in color book, NO shaded color book, NO manga, NO anime, NO cartoon.";
}

function build(){
  try{
    sync();
    const ctx = activityContext();
    const prompt = `Generate an image strictly following this prompt.

PRIORITY SYSTEM — READ FIRST:
The image must obey PRIORITY 1 before all other instructions.
PRIORITY 1 controls: face identity, hairstyle, uniform type, apron type, button count, button location, apron colour and apron construction.
PRIORITY 2 controls: fabric, uniform state, cleanliness, hosiery and footwear.
PRIORITY 3 controls: activity, pose, interaction and location.
PRIORITY 4 controls: visual style, camera and atmosphere.

━━━━━━━━━━━━━━━━━━
PRIORITY 1 — IDENTITY
━━━━━━━━━━━━━━━━━━

${identityBlock()}

━━━━━━━━━━━━━━━━━━
PRIORITY 1 — HAIRSTYLE
━━━━━━━━━━━━━━━━━━

${hairstyleBlock()}

━━━━━━━━━━━━━━━━━━
PRIORITY 1 — UNIFORM AND APRON
━━━━━━━━━━━━━━━━━━

${uniformBlock()}

━━━━━━━━━━━━━━━━━━
PRIORITY 3 — SCENE AND ACTION
━━━━━━━━━━━━━━━━━━

Location: ${label(state.location,D.locations)}
Activity: ${label(state.activity,D.sceneActivities[state.location])}
Narrative moment: ${label(state.moment,D.moments)}
Light: ${label(state.light,D.lighting)}
Pets: ${label(state.pets,D.pets)}
${((state.pets || '').includes('Coco') || (state.activity || '').includes('Coco')) ? D.specialLocks.cocoLolaLock : ''}
Emotion: ${label(state.emotion,D.emotions)}

Automatic contextual action:
Pose: ${ctx.pose}
Gaze: ${state.gazeDirection === "auto gaze" ? ctx.gaze : promptText(D.gazeDirections,state.gazeDirection)}
Hands: ${ctx.hands}
Object / environment interaction: ${ctx.object}
Action: ${ctx.action}

${selectedActivityIsPassive() ? "PASSIVE POSTURE LOCK: no task, no tools, no ironing board, no laundry, no tray, no books handled. The character is simply standing in professional service posture." : ""}

Residence: private luxury residence only. Never hotel, resort, commercial building or hospitality environment.
${roomLock()}

━━━━━━━━━━━━━━━━━━
PRIORITY 4 — CAMERA AND STYLE
━━━━━━━━━━━━━━━━━━

${styleBlock()}

NEGATIVE PROMPT:
${negativePrompt()}`;

    $("output").value = prompt;
    $("negativeOutput").value = negativePrompt();
    $("status").textContent = `Prompt V5.8.2 generado · ${prompt.length.toLocaleString("es-ES")} caracteres`;
    return prompt;
  }catch(err){
    console.error(err);
    $("status").textContent = "Error generando prompt: " + err.message;
    return "";
  }
}

function savePreset(){
  sync();
  const name = prompt("Nombre del preset:");
  if(!name) return;
  const list = getPresets();
  const item = {name, date:new Date().toLocaleString("es-ES"), state:{...state}};
  const idx = list.findIndex(p => p.name === name);
  if(idx >= 0){
    if(!confirm("Ya existe un preset con ese nombre. ¿Reemplazarlo?")) return;
    list[idx] = item;
  } else list.push(item);
  localStorage.setItem("criadas_v58_presets", JSON.stringify(list));
  refreshPresetList();
  $("status").textContent = "Preset guardado: " + name;
}
function getPresets(){
  try{return JSON.parse(localStorage.getItem("criadas_v58_presets") || "[]");}catch(e){return []}
}
function refreshPresetList(){
  const el = $("presetList");
  if(!el) return;
  el.innerHTML = "";
  getPresets().forEach((p,i)=>{
    const o = document.createElement("option");
    o.value = String(i);
    o.textContent = `${p.name} (${p.date || "sin fecha"})`;
    el.appendChild(o);
  });
}
function loadPreset(){
  const list = getPresets();
  const el = $("presetList");
  if(!list.length){ alert("No hay presets guardados."); return; }
  const idx = Number(el.value || 0);
  Object.assign(state, list[idx].state || {});
  hydrate();
  build();
}
function deletePreset(){
  const list = getPresets();
  const el = $("presetList");
  if(!list.length) return;
  const idx = Number(el.value || 0);
  if(!confirm("¿Eliminar preset?")) return;
  list.splice(idx,1);
  localStorage.setItem("criadas_v58_presets", JSON.stringify(list));
  refreshPresetList();
}
function exportPreset(){
  sync();
  $("presetBox").value = JSON.stringify({version:"5.8", state:{...state}}, null, 2);
}
function importPreset(){
  try{
    const p = JSON.parse($("presetBox").value);
    Object.assign(state, p.state || p);
    hydrate();
    build();
  }catch(e){ alert("JSON no válido: " + e.message); }
}
function copyPrompt(){
  navigator.clipboard?.writeText($("output").value).then(()=>{$("status").textContent="Prompt copiado";}).catch(()=>{
    $("output").select(); document.execCommand("copy");
  });
}
function downloadPrompt(){
  const blob = new Blob([$("output").value], {type:"text/plain;charset=utf-8"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "prompt_criadas_v5_8.txt";
  a.click();
  URL.revokeObjectURL(a.href);
}
function randomFrom(list){return list[Math.floor(Math.random()*list.length)]?.value}
function randomize(mode){
  state.uniformType = randomFrom(D.uniformTypes);
  updateAprons();
  state.apronType = randomFrom(D.apronsByUniform[state.uniformType]);
  state.fabric = randomFrom(D.fabrics);
  state.color = mode === "conservative" ? randomFrom(D.colors.slice(0,17)) : randomFrom(D.colors);
  state.hairstyle = randomFrom(D.hairstyles);
  state.location = randomFrom(D.locations);
  updateActivities();
  state.activity = randomFrom(D.sceneActivities[state.location]);
  state.moment = randomFrom(D.moments);
  state.light = randomFrom(D.lighting);
  state.emotion = randomFrom(D.emotions);
  state.shot = randomFrom(D.shots);
  state.composition = randomFrom(D.compositions);
  state.narrativeComposition = mode === "creative" ? randomFrom(D.narrativeCompositions) : "normal composition";
  state.gazeDirection = mode === "creative" ? randomFrom(D.gazeDirections) : "auto gaze";
  state.photoStyle = mode === "creative" ? randomFrom(D.photoStyles) : "documentary photography";
  hydrate();
  build();
}

function init(){
  document.querySelectorAll(".tabs button").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tabs button").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
      btn.classList.add("active");
      $("tab-" + btn.dataset.tab).classList.add("active");
    });
  });

  fillSelect("uniformType", D.uniformTypes, state.uniformType);
  fillSelect("apronType", D.apronsByUniform[state.uniformType], state.apronType);
  fillSelect("fabric", D.fabrics, state.fabric);
  fillSelect("color", D.colors, state.color);
  fillSelect("secondaryColor", D.secondaryColors, state.secondaryColor);
  fillSelect("hairstyle", D.hairstyles, state.hairstyle);
  fillSelect("stockings", D.stockings, state.stockings);
  fillSelect("hosieryDensity", D.hosieryDensities, state.hosieryDensity);
  fillSelect("uniformCondition", D.uniformConditions, state.uniformCondition);
  fillSelect("uniformCleanliness", D.uniformCleanliness, state.uniformCleanliness);
  fillSelect("location", D.locations, state.location);
  fillSelect("activity", D.sceneActivities[state.location], state.activity);
  fillSelect("moment", D.moments, state.moment);
  fillSelect("light", D.lighting, state.light);
  fillSelect("pets", D.pets, state.pets);
  fillSelect("emotion", D.emotions, state.emotion);
  fillSelect("shot", D.shots, state.shot);
  fillSelect("format", D.formats, state.format);
  fillSelect("publicationTarget", D.publicationTargets, state.publicationTarget);
  fillSelect("composition", D.compositions, state.composition);
  fillSelect("narrativeComposition", D.narrativeCompositions, state.narrativeComposition);
  fillSelect("gazeDirection", D.gazeDirections, state.gazeDirection);
  fillSelect("camera", D.cameras, state.camera);
  fillSelect("cameraAngle", D.cameraAngles, state.cameraAngle);
  fillSelect("lens", D.lenses, state.lens);
  fillSelect("captureType", D.captureTypes, state.captureType);
  fillSelect("photoStyle", D.photoStyles, state.photoStyle);
  fillSelect("visualTreatment", D.visualTreatments, state.visualTreatment);
  fillSelect("domesticRealism", D.domesticRealism, state.domesticRealism);
  fillSelect("residenceState", D.residenceStates, state.residenceState);
  fillSelect("textOverlay", D.textOverlays, state.textOverlay);

  document.querySelectorAll("select,input,textarea").forEach(el => {
    el.addEventListener("change", () => {
      sync();
      if(el.id === "uniformType") updateAprons();
      if(el.id === "location") updateActivities();
      updateSecondary();
    });
  });
  $("referenceSystem").addEventListener("change",()=>{sync();updateSecondary();});

  $("generate").addEventListener("click", build);
  $("copy").addEventListener("click", copyPrompt);
  $("download").addEventListener("click", downloadPrompt);
  $("savePreset").addEventListener("click", savePreset);
  $("loadPreset").addEventListener("click", loadPreset);
  $("deletePreset").addEventListener("click", deletePreset);
  $("exportPreset").addEventListener("click", exportPreset);
  $("importPreset").addEventListener("click", importPreset);
  $("randomConservative").addEventListener("click",()=>randomize("conservative"));
  $("randomBalanced").addEventListener("click",()=>randomize("balanced"));
  $("randomCreative").addEventListener("click",()=>randomize("creative"));

  updateSecondary();
  refreshPresetList();
  build();
}

document.addEventListener("DOMContentLoaded", init);
})();
