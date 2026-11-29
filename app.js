const app = document.querySelector("#app");
const modal = document.querySelector("#modal");
const storeKey = "rep-atlas-workout-data-v1";
const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const muscles = ["chest", "shoulders", "biceps", "triceps", "forearms", "abs", "obliques", "serratus", "traps", "upperBack", "lats", "lowerBack", "glutes", "quads", "adductors", "hamstrings", "calves"];
const gearOptions = ["bodyweight", "dumbbells", "barbell", "cable", "machine", "band", "kettlebell", "pullupBar", "cardio", "other"];
const gearNames = {bodyweight:"Bodyweight",dumbbells:"Dumbbells",barbell:"Barbell",cable:"Cable",machine:"Machine",band:"Band",kettlebell:"Kettlebell",pullupBar:"Pull-up bar",cardio:"Cardio machine",other:"Specialty equipment"};
const muscleNames = {lowerBack:"Lower back",upperBack:"Upper back"};
const patternNames = {push:"Push",pull:"Pull",squat:"Squat",hinge:"Hinge",core:"Core",conditioning:"Cardio"};
const specificEquipmentById = {
  "machine-chest-press":"Seated chest-press machine, selectorized or plate-loaded",
  "skierg-intervals":"SkiErg / ski trainer with adjustable damper; use a moderate damper (about 3–5) and drive power through the strap handles",
  "skierg-power-intervals":"SkiErg / ski trainer with adjustable damper; use a moderate damper (about 3–5) and drive power through the strap handles",
  "skierg-steady":"SkiErg / ski trainer with adjustable damper; use a moderate damper (about 3–5)",
  "assault-bike-intervals":"Air bike / fan bike with moving handles (AssaultBike or equivalent)",
  "treadmill-hill-repeats":"Treadmill with adjustable incline and safety clip",
  "rowing-power-intervals":"Indoor rowing ergometer with adjustable damper and foot straps",
  "stair-climber-hiit":"Stair-climber machine with adjustable step rate",
  "machine-incline-press":"Incline chest-press machine",
  "pec-deck":"Pec-deck machine with chest-fly arms or pads",
  "machine-row":"Seated row machine with handles",
  "chest-supported-machine-row":"Chest-supported row machine",
  "assisted-pull-up":"Counterweighted assisted pull-up machine with knee or foot pad",
  "leg-press":"Horizontal or 45-degree leg-press machine",
  "hack-squat":"Hack-squat sled with shoulder and back pads",
  "belt-squat":"Belt-squat machine with a hip belt",
  "leg-extension":"Leg-extension machine with a shin pad",
  "seated-calf-raise":"Seated calf-raise machine with a thigh pad",
  "standing-machine-calf-raise":"Standing calf-raise machine with shoulder pads",
  "seated-leg-curl":"Seated leg-curl machine with thigh and ankle pads",
  "lying-leg-curl":"Lying leg-curl machine with an ankle pad",
  "standing-leg-curl":"Standing single-leg curl machine with an ankle pad",
  "back-extension":"45-degree back-extension bench or back-extension machine",
  "reverse-hyperextension":"Reverse-hyperextension machine or reverse-hyper bench",
  "cable-crossover":"Dual-pulley cable station with two D-handles",
  "low-to-high-cable-fly":"Dual-pulley cable station with D-handles set low",
  "high-to-low-cable-fly":"Dual-pulley cable station with D-handles set high",
  "rope-pushdown":"High cable pulley with rope attachment",
  "straight-bar-pushdown":"High cable pulley with straight-bar attachment",
  "overhead-cable-extension":"Adjustable cable station with rope or single handle",
  "lat-pulldown":"Lat-pulldown station with a long bar",
  "close-grip-pulldown":"Lat-pulldown station with a close-grip V-handle",
  "single-arm-pulldown":"High cable pulley with a single D-handle",
  "seated-cable-row":"Low cable row station with a V-handle",
  "wide-grip-cable-row":"Low cable pulley with a long bar",
  "cable-face-pull":"Cable pulley with rope attachment set near face height",
  "cable-rear-delt-fly":"Dual-pulley cable station with two D-handles",
  "cable-pull-through":"Low cable pulley with rope attachment",
  "cable-romanian-deadlift":"Low cable pulley with a straight bar or two handles",
  "cable-wood-chop":"Adjustable cable pulley with a single D-handle",
  "cable-pallof-press":"Cable pulley with a single D-handle set at chest height",
  "kneeling-cable-crunch":"High cable pulley with rope attachment",
  "treadmill-incline-walk":"Treadmill with adjustable incline",
  "stationary-bike":"Stationary exercise bike",
  "elliptical":"Elliptical trainer",
  "stair-climber":"Stair-climber machine",
  "rowing-ergometer":"Indoor rowing ergometer",
  "treadmill-easy-run":"Treadmill",
  "treadmill-run-walk":"Treadmill with speed controls",
  "treadmill-tempo-run":"Treadmill with speed controls",
  "treadmill-long-run":"Treadmill",
  "treadmill-recovery-walk":"Treadmill",
  "bike-easy-ride":"Stationary exercise bike",
  "bike-intervals":"Stationary exercise bike with resistance controls",
  "bike-tempo":"Stationary exercise bike with resistance controls",
  "bike-recovery":"Stationary exercise bike",
  "elliptical-steady":"Elliptical trainer",
  "elliptical-intervals":"Elliptical trainer with resistance controls",
  "rowing-steady":"Indoor rowing ergometer",
  "rowing-intervals":"Indoor rowing ergometer with monitor",
  "stair-climber-steady":"Stair-climber machine",
  "stair-climber-intervals":"Stair-climber machine with pace controls",
  "treadmill-incline":"Treadmill with adjustable incline",
  "rower-easy":"Indoor rowing ergometer"
};
const planVariationNames = ["Balanced", "Compound focus", "Target muscle focus", "Extra variety"];
let data;
let tab = "plans";
let openPlanId = null;
let sharedImportDraft = null;
let librarySearch = "";
let logDraft = [];
let workoutContext = null;
let workoutWeightUnit = "lb";
let workoutExerciseSearch = "";
let logSelectedExerciseId = "";
let appReady = false;
let queuedAppLaunchUrl = null;
let pendingSharedPlanHandoffUrl = "";
let progressExerciseId = "";
let calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
const exerciseSearchTextCache = new WeakMap();

const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const label = value => muscleNames[value] || gearNames[value] || patternNames[value] || String(value).replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, c => c.toUpperCase());
const humanList = values => values.length < 2 ? values[0] || "the body" : `${values.slice(0,-1).join(", ")} and ${values.at(-1)}`;
const uid = () => crypto.randomUUID();
const all = selector => [...document.querySelectorAll(selector)];
const getPlan = id => data.plans.find(plan => plan.id === id) || (sharedImportDraft?.id === id ? sharedImportDraft : null);
const persist = () => localStorage.setItem(storeKey, JSON.stringify(data));
const toast = message => { const node = document.createElement("div"); node.className = "toast"; node.textContent = message; document.body.append(node); setTimeout(() => node.remove(), 2800); };
const saveAndRender = message => { persist(); render(); if (message) toast(message); };
function equipmentNeeded(exercise) {
  if (typeof exercise.specificEquipment==="string"&&exercise.specificEquipment.trim()) return exercise.specificEquipment.trim();
  if (specificEquipmentById[exercise.id]) return specificEquipmentById[exercise.id];
  const name = String(exercise.name || "").toLowerCase();
  if (exercise.gear === "machine") return `${exercise.name} machine`;
  if (exercise.gear === "cardio") return /treadmill/.test(name) ? "Treadmill" : /bike/.test(name) ? "Stationary exercise bike" : /elliptical/.test(name) ? "Elliptical trainer" : /stair/.test(name) ? "Stair-climber machine" : "Indoor rowing ergometer";
  if (exercise.gear === "cable") return "Adjustable cable station with the handle or attachment for this movement";
  if (exercise.gear === "dumbbells") return /one-arm|single-arm|suitcase|side-bend|russian-twist/.test(name) ? "One dumbbell" : /bench|incline|chest-supported|hip-thrust|step-up/.test(name) ? "One or two dumbbells and a stable bench or step" : "One or two dumbbells, depending on the variation";
  if (exercise.gear === "barbell") return /bench-press|floor-press/.test(name) ? "Barbell, weight plates, and a bench or clear floor space; use a rack and safeties when available" : /squat|overhead-press/.test(name) ? "Barbell, weight plates, and a rack with safeties set for your range" : "Barbell and weight plates; use a rack if the starting position requires one";
  if (exercise.gear === "band") return /pull-apart/.test(name) ? "Light resistance band held in both hands" : "Resistance band; use a secure anchor for pulling or pressing variations";
  if (exercise.gear === "kettlebell") return /farmer-carry/.test(name) ? "One or two kettlebells, with two for a farmer carry" : "One kettlebell sized so you can control every repetition";
  if (exercise.gear === "pullupBar") return "Securely mounted pull-up bar; use a step only to reach the start position";
  if (exercise.gear === "other") return `Specialty equipment for ${exercise.name}`;
  if (/swim/.test(name)) return "Swimming pool, swimsuit, and goggles if desired";
  if (/jump-rope/.test(name)) return "Jump rope and clear, level floor space";
  if (/step-up|bulgarian|bench-dip/.test(name)) return "Stable bench, step, or box that will not slide";
  if (/incline-push-up/.test(name)) return "Stable raised surface such as a bench or counter";
  if (/wall/.test(name)) return "Clear wall and a non-slip floor";
  if (/hiking|outdoor|brisk-walk|easy-jog|shadowboxing|dance/.test(name)) return "Comfortable shoes and a clear, safe route or floor space";
  if (/prone|plank|dead-bug|crunch|bird-dog|superman|flutter|mountain-climber/.test(name)) return "Exercise mat or comfortable floor space";
  return "No equipment required";
}

function exerciseDescription(exercise) {
  if (typeof exercise.description==="string"&&exercise.description.trim()) return exercise.description.trim();
  const name = String(exercise.name || "This exercise");
  const lower = name.toLowerCase();
  let movement = ({push:"pressing movement",pull:"pulling movement",squat:"knee-dominant lower-body movement",hinge:"hip-hinge movement",core:"trunk-stability movement",conditioning:"cardio session"})[exercise.pattern] || "strength movement";
  if (/fly|crossover|pec deck/.test(lower)) movement = "controlled arm-fly movement";
  else if (/curl/.test(lower)) movement = "controlled curling movement";
  else if (/row|pulldown|pull-up|chin-up|face pull/.test(lower)) movement = "pulling movement";
  else if (/lunge|split squat/.test(lower)) movement = "single-leg squat movement";
  else if (/deadlift|good morning|romanian|swing/.test(lower)) movement = "hip-hinge movement";
  else if (/hip thrust|glute bridge/.test(lower)) movement = "hip-extension movement";
  else if (/plank|hold/.test(lower)) movement = "timed isometric trunk exercise";
  else if (/raise|shrug/.test(lower)) movement = "controlled raising movement";
  const targets = humanList((exercise.muscles || []).map(muscle => label(muscle).toLowerCase()));
  return `${name} is a ${movement} that trains ${targets}. Its ${label(exercise.pattern).toLowerCase()} pattern and ${label(exercise.gear).toLowerCase()} setup make it a distinct option in your plan.`;
}

function exerciseInstructions(exercise) {
  if (Array.isArray(exercise.instructions) && exercise.instructions.length) return exercise.instructions.map(step => String(step).trim()).filter(Boolean);
  const name = String(exercise.name || "this exercise");
  const lower = name.toLowerCase();
  const equipment = equipmentNeeded(exercise);
  if (exercise.pattern === "conditioning") {
    const intervals = /interval|hard|hiit|power|repeat/.test(lower);
    const machine = exercise.gear === "cardio";
    if(/skierg/.test(lower))return [
      `Set up ${name} using ${equipment}; adjust the foot straps and check that the handles move freely.`,
      "Stand facing the monitor with feet about hip-width apart, knees soft, and one handle in each hand.",
      "Hinge gently at the hips and brace your trunk, then pull both handles down using your lats and arms, finishing near your thighs.",
      "Let the handles return overhead under control; extend your arms and hips without arching your lower back.",
      "Keep the damper moderate (about 3–5 on a Concept2). Make the work harder with a stronger, faster pull rather than cranking up the damper."
    ];
    return [
      `Set up ${name} using ${equipment}; check the space or route before you begin.`,
      machine ? "Adjust the seat, handles, or step position before increasing speed or resistance." : "Begin at an easy pace until your breathing and movement feel settled.",
      intervals ? "Alternate the harder and easier periods listed for your session; keep the recoveries comfortable." : "Hold a steady, comfortable effort that you can maintain for the planned time.",
      "Keep your posture relaxed and use a smooth, repeatable rhythm rather than chasing speed.",
      "Ease the pace before stopping. Stop if you feel sharp pain, dizziness, or unusual shortness of breath."
    ];
  }
  const setup = `Set up ${name} with ${equipment}. Start with a light load or easy variation and clear the area around you.`;
  if (/push-up/.test(lower)) return [setup,"Place your hands in the position for this variation and make a straight line from head through hips.","Brace gently and lower your chest under control while keeping elbows at a comfortable angle.","Press the floor or raised surface away to return to the start without letting your hips sag.","Use the incline, hand position, or range named in the variation; stop before form breaks down."];
  if (/fly|crossover|pec deck/.test(lower)) return [setup,"Set the handles or pads so your shoulders feel comfortable, then stand or sit tall with a soft bend in your elbows.","Bring your arms through a controlled arc in front of your chest without changing the elbow bend much.","Pause briefly when your hands or pads come together, then open your arms slowly to the comfortable start position.","Keep your shoulders relaxed and avoid stretching farther than feels controlled."];
  if (/pushdown/.test(lower)) return [setup,"Stand tall, hold the attachment, and keep your elbows close to your sides.","Straighten your elbows to move the handle down while your upper arms stay mostly still.","Pause briefly, then let the handle return slowly until your elbows bend comfortably.","Keep your wrists neutral and avoid rocking your torso to move the load."];
  if (/extension/.test(lower) && exercise.pattern === "push") return [setup,"Set your feet and brace lightly; keep your upper arms steady beside or above your head as the variation requires.","Bend your elbows to lower the handle or weight through a comfortable range.","Straighten your elbows smoothly to return, keeping the shoulders quiet.","Use a load that lets you move without arching your back or flaring your ribs."];
  if (/press|dip/.test(lower) && exercise.pattern === "push") return [setup,"Set your feet or body securely and grip the handles or weight with wrists stacked comfortably.","Brace gently and lower the weight or body under control, keeping shoulders and elbows comfortable.","Press smoothly back to the starting position and breathe out through the effort.","Avoid bouncing or forcing your elbows into a hard lockout."];
  if (/pull-up|chin-up|pulldown/.test(lower)) return [setup,"Secure your grip and begin with shoulders relaxed, not shrugged toward your ears.","Pull your elbows down toward your sides to raise your body or bring the bar toward your upper chest.","Pause briefly without swinging, then return slowly to the starting position.","Use the assistance or load that allows a controlled range; avoid kicking to finish repetitions."];
  if (/curl/.test(lower) && exercise.pattern === "pull") return [setup,"Stand or sit tall and hold the weight or handle with wrists neutral.","Keep your upper arms steady and bend your elbows to lift the weight through a comfortable range.","Pause briefly, then lower slowly until your arms are almost straight.","Avoid swinging your torso or letting your wrists fold back."];
  if (/row|face pull|reverse fly/.test(lower)) return [setup,"Set your stance or seat so the cable, machine, or weight starts within reach; brace your torso.","Draw your elbows along the path for this variation, bringing the handle toward your ribs, upper chest, or face.","Pause briefly with shoulders away from your ears, then reach forward slowly without rounding your back.","Keep the torso steady and use a load you can return under control."];
  if (/shrug/.test(lower)) return [setup,"Stand tall with the weights by your sides and arms relaxed.","Lift your shoulders straight up in a small, controlled motion without rolling them.","Pause briefly, then lower your shoulders slowly.","Keep your neck relaxed and avoid using a heavy load that makes you bounce."];
  if (/lunge|split squat|step-up/.test(lower)) return [setup,"Stand close to the step or set your feet in the named split stance; keep your balance before adding load.","Bend your knees and lower under control, keeping the front knee aligned with the toes.","Press through the whole front foot to rise or step back to the start.","Complete the planned repetitions on both sides when the exercise is unilateral."];
  if (/wall sit/.test(lower)) return [setup,"Stand with your back against a clear wall and place your feet far enough forward to balance.","Slide down only as far as you can keep your feet flat and knees comfortable.","Hold the position while breathing steadily and keeping your back against the wall.","Press through your feet to stand, using your hands for support if needed."];
  if (/calf raise/.test(lower)) return [setup,"Stand or sit securely with the balls of your feet supported and heels free to move.","Raise your heels smoothly, keeping pressure through the big-toe side of each foot.","Pause briefly at the top, then lower your heels slowly to a comfortable stretch.","Keep your ankles steady and avoid bouncing at the bottom."];
  if (/leg press|hack squat|belt squat|leg extension/.test(lower)) return [setup,"Adjust the seat, pads, and safety stops so the machine fits you; begin with a light load.","Keep your feet stable and knees tracking in the same direction as your toes as you lower or bend.","Press or extend smoothly through a comfortable range without bouncing or forcing a hard knee lockout.","Return the weight slowly and follow the machine's release and safety instructions."];
  if (/leg curl/.test(lower)) return [setup,"Adjust the seat or pad so it rests comfortably near your ankles and thighs; brace against the support.","Bend your knee to draw your heel toward your body through a comfortable range.","Pause briefly, then straighten your knee slowly without letting the weight stack slam.","Keep your hips still and use the machine's safety and adjustment instructions."];
  if (/deadlift|good morning|romanian|swing/.test(lower)) return [setup,"Place the load close to your body and stand with feet stable; keep a soft bend in your knees.","Push your hips back while keeping your spine long and the load close; lower only as far as you can stay braced.","Drive your hips forward to stand tall, keeping the movement smooth rather than leaning back.",/swing/.test(lower)?"For a kettlebell swing, let the hips create the motion; do not lift the bell overhead with your arms.":"Breathe steadily and stop the set if your back position or balance changes."];
  if (/hip thrust|glute bridge/.test(lower)) return [setup,"Set your feet flat and position your shoulders or upper back as this variation requires.","Brace gently and press through your feet to raise your hips until your torso and thighs align comfortably.","Pause while squeezing your glutes, keeping ribs down and avoiding an exaggerated back arch.","Lower your hips slowly and reset before the next repetition."];
  if (/back extension|reverse hyper/.test(lower)) return [setup,"Adjust the pad so your hips can move freely and secure your feet or ankles as the machine requires.","Brace lightly and move at your hips through a comfortable range while keeping your spine long.","Return to a straight body line without swinging or lifting beyond neutral.","Use a light load until the machine's movement feels familiar."];
  if (/plank|hollow hold|wall sit|suitcase hold/.test(lower)) return [setup,"Set your hands, forearms, or weight in the named position and create a stable base.","Brace gently around your midsection while keeping your ribs and pelvis aligned.","Breathe steadily and hold only while you can maintain the position.","End the hold before your lower back sags or your shoulders lose their position."];
  if (/dead bug|bird dog|superman/.test(lower)) return [setup,"Lie face up or face down as the movement requires and set your spine in a comfortable neutral position.","Brace gently and move the opposite arm and leg, or the named limbs, without twisting your torso.","Pause briefly at the controlled end of the range, then return slowly.","Use a smaller range if your back arches or your balance shifts."];
  if (/crunch|knee raise|leg raise|flutter kick/.test(lower)) return [setup,"Lie down or hang securely as the variation requires, and brace before moving.","Bring your ribs toward your pelvis or lift your legs using your trunk, not momentum.","Lower or extend slowly until you can keep your back position controlled.","Keep your neck relaxed and shorten the range if your back arches."];
  if (/wood chop|twist|windmill|halo|pallof/.test(lower)) return [setup,"Set your feet and hold the handle or weight securely; brace your trunk before moving.","Move through the rotation or anti-rotation path named in the exercise, keeping the motion smooth.","Keep your hips and shoulders controlled and avoid forcing the end range.","Return slowly and complete both sides when the movement is one-sided."];
  if (exercise.pattern === "squat") return [setup,"Set your feet about shoulder-width or in the stance named for this variation, with toes turned out slightly if comfortable.","Brace gently and bend your hips and knees, keeping your knees aligned with your toes.","Lower to a depth you can control while keeping your feet grounded.","Press through the whole foot to stand, keeping your torso steady."];
  if (exercise.pattern === "hinge") return [setup,"Stand with feet stable and knees soft; brace gently before the first repetition.","Push your hips back and let your torso tip forward while keeping your spine long.","Stop at the deepest point you can control, then drive your hips forward to stand.","Keep the load close and avoid rounding or overextending your back."];
  if (exercise.pattern === "core") return [setup,"Set up on a stable floor or support and arrange any weight or handle within reach.","Brace gently around your middle and keep your breathing steady.","Move slowly through the range named in the exercise without using momentum.","Reset between repetitions and use a smaller range if your back or hips shift."];
  return [setup,"Set a stable stance and brace lightly before moving.","Move through the exercise's comfortable range with a smooth, controlled tempo.","Return to the start slowly and keep your joints aligned with the direction of movement.","Breathe steadily and stop if you feel sharp pain or lose control of the movement."];
}

function cardioDifficultyForGoal(goal="") {
  const value=String(goal).toLowerCase();
  if (/very hard|extreme|all[\s-]?out|max(?:imum)? effort|race pace|elite|brutal|high intensity|\bhiit\b/.test(value)) return "very-hard";
  if (/hard|intense|intensive|challeng(?:e|ing)|condition(?:ing)?|gas tank|work capacity|on[- ]the[- ]job|job requirements|physically demanding|tactical|firefighter|military|police|physical test|ruck|sprint|interval|threshold/.test(value)) return "hard";
  if (/beginner|new to exercise|recovery|recover|easy|low impact|gentle|light|returning to exercise/.test(value)) return "easy";
  return "moderate";
}

function cardioDifficultyName(difficulty) {
  return ({easy:"Easy / recovery",moderate:"Moderate",hard:"Hard", "very-hard":"Very hard"})[difficulty]||"Moderate";
}

function cardioDifficultyForExercise(exercise) {
  const value=String(exercise.id||"")+" "+String(exercise.name||"");
  if(/hard|hiit|power.interval/i.test(value))return "hard";
  if(/easy|recovery/i.test(value))return "easy";
  return "moderate";
}

function cardioDifficultyHint(form) {
  const suggested=cardioDifficultyForGoal([data.profile?.overallGoal,form.elements.goal.value].filter(Boolean).join(" "));
  const selected=form.elements.cardioDifficulty.value;
  const hint=form.querySelector("#cardio-difficulty-hint");
  if(!hint)return;
  hint.textContent=selected==="auto"
    ? `Goal wording suggests ${cardioDifficultyName(suggested)}. Hard sessions use sustained work intervals at RPE 8–9/10 with planned recovery; very hard means advanced efforts, not uncontrolled all-out sprints.`
    : `Cardio is set to ${cardioDifficultyName(selected)}. You can change this here or on the saved plan.`;
}

function cardioDurationFor(exercise,difficulty="moderate") {
  const id=String(exercise.id||"").toLowerCase();
  if(difficulty==="very-hard")return /long-run|hiking/.test(id)?40:/tempo/.test(id)?36:34;
  if(difficulty==="hard")return /long-run|hiking/.test(id)?35:/tempo/.test(id)?33:30;
  if(/long-run|hiking/.test(id))return 35;
  if(/tempo/.test(id))return 30;
  if(/recovery/.test(id))return 20;
  if(/interval|run-walk|jump-rope/.test(id))return 20;
  if(/easy|steady/.test(id))return 30;
  return 25;
}

function cardioPrescription(exercise, duration=30, difficulty="moderate") {
  if(exercise.pattern!=="conditioning")return null;
  const id=String(exercise.id||"").toLowerCase(),name=String(exercise.name||"").toLowerCase();
  const minutes=Math.max(10,Number(duration)||30);
  const recovery=/recovery/.test(id+" "+name),long=/long-run|hiking/.test(id+" "+name),tempo=/tempo/.test(id+" "+name),interval=/interval|run-walk|jump-rope/.test(id+" "+name),carry=/farmer-carry/.test(id+" "+name);
  const intense=difficulty==="hard"||difficulty==="very-hard",veryHard=difficulty==="very-hard";
  const warmup=recovery&&!intense||carry?3:5,cooldown=recovery&&!intense||carry?3:5,mainMinutes=Math.max(4,minutes-warmup-cooldown);
  let main;
  if(carry)main="4–6 carries of 30–45 seconds; walk or rest 60–90 seconds between carries.";
  else if(/skierg/.test(id+" "+name)&&/power/.test(id+" "+name)){
    const rounds=intense?Math.max(3,Math.min(veryHard?8:6,Math.floor(mainMinutes/3))):6;
    main=intense?`${rounds} × 75 seconds powerful at RPE ${veryHard?"9":"8–9"}, with 105 seconds very easy between efforts. Drive down through the handles, then recover fully.`:"6 × 60 seconds strong at RPE 7, with 90 seconds easy between efforts.";
  }
  else if(/skierg/.test(id+" "+name)&&intense)main=`${Math.max(4,Math.floor(mainMinutes/2))} × 1 minute hard at RPE ${veryHard?"9":"8–9"}, with 1 minute very easy between efforts. Keep each pull crisp; reduce the pace if technique breaks down.`;
  else if(/assault-bike/.test(id+" "+name)&&intense){const rounds=Math.max(4,Math.floor(mainMinutes/2.5));main=`${rounds} × 1 minute hard at RPE ${veryHard?"9":"8–9"}, with 90 seconds easy pedaling between efforts. Push and pull the handles smoothly; do not sprint beyond control.`;}
  else if(/treadmill-hill/.test(id+" "+name)&&intense){const rounds=Math.max(3,Math.floor(mainMinutes/4));main=`${rounds} × 2 minutes uphill at RPE ${veryHard?9:8}, with 2 minutes easy walking at 1% incline. Keep the stride controlled and use the safety clip.`;}
  else if(/swim/.test(id+" "+name)&&interval)main=intense?`${veryHard?12:10} × 50 m strong at RPE ${veryHard?9:8}, then rest or easy-swim 30–45 seconds. Adjust to pool length and keep stroke form smooth.`:"8 × 50 m: swim each length at RPE 6–7, then rest or easy-swim 20–30 seconds. Adjust the distance to your pool length.";
  else if(/swim/.test(id+" "+name))main=`Swim easily for ${mainMinutes} minutes, pausing briefly at the wall whenever needed.`;
  else if(/jump-rope/.test(id+" "+name)){
    const rounds=Math.max(4,Math.floor(mainMinutes/(intense?1.5:1.5)));
    main=intense?`${rounds} rounds of 45 seconds fast, light-footed jumping at RPE ${veryHard?9:8}, then 45 seconds easy marching or rest.`:`${rounds} rounds of 30 seconds of relaxed jumping and 60 seconds of easy marching or rest.`;
  } else if(/run-walk/.test(id+" "+name)){
    const rounds=Math.max(3,Math.floor(mainMinutes/(intense?3:3)));
    main=intense?`${rounds} rounds of 90 seconds running at RPE ${veryHard?9:8}, then 90 seconds easy jogging or brisk walking (RPE 2–3).`:`${rounds} rounds of 1 minute easy jogging (RPE 5–6) and 2 minutes brisk walking (RPE 2–3).`;
  } else if(interval){
    const rounds=Math.max(3,Math.floor(mainMinutes/2));
    main=intense?`${rounds} rounds of 1 minute hard (RPE ${veryHard?9:8}–9) and 1 minute easy (RPE 2–3). Keep every hard repetition strong and repeatable, not all-out.`:`${rounds} rounds of 1 minute strong (RPE 7) and 1 minute easy (RPE 2–3). Keep the hard efforts controlled, not all-out.`;
  } else if(tempo)main=intense?`3 rounds of 6 minutes at RPE ${veryHard?"8–9":"8"}, with 2 minutes easy between rounds. Use any remaining time at a relaxed steady pace.`:`3 rounds of 5 minutes at a comfortably hard RPE 6, with 2 minutes easy between rounds. Use the remaining time for relaxed steady movement.`;
  else if(intense){
    const rounds=Math.max(2,Math.floor(mainMinutes/6));
    main=`${rounds} rounds of 4 minutes strong at RPE ${veryHard?"8–9":"8"}, then 2 minutes easy at RPE 2–3. Stay smooth and consistent across every effort.`;
  }
  else if(long)main=`Stay at an easy conversational effort (RPE 3–4) for ${mainMinutes} minutes. Slow down or take short walk breaks as needed.`;
  else if(recovery)main=`Keep ${mainMinutes} minutes very easy (RPE 2–3); you should be able to speak in full sentences throughout.`;
  else main=`Hold a steady, conversational effort (RPE 3–5) for ${mainMinutes} minutes. You should be able to speak in full sentences.`;

  let settings;
  if(/skierg/.test(id))settings="Concept2 SkiErg: set the damper around 3–5 (or drag factor about 100–130); the damper is not a resistance gear. Build effort with a quick hip hinge and strong downward pulls, then return easily. If your unit uses levels, begin near the middle and adjust by RPE.";
  else if(/assault-bike/.test(id))settings="Air bike: use a smooth cadence and both moving handles; there is no fixed resistance setting. Raise cadence and handle drive for work intervals, then pedal gently for recovery.";
  else if(/treadmill-hill/.test(id))settings="Set uphill repeats around 5–8% incline and an easy walk recovery at 1%. Adjust speed to stay within the prescribed RPE; attach the safety clip and avoid holding the rails.";
  else if(/treadmill-incline/.test(id))settings="Walking: start around 3% incline and 2.5–3.5 mph, then adjust speed so effort stays at the target RPE. Keep the rails for balance only.";
  else if(/treadmill/.test(id))settings="Running: begin at 0–1% incline and choose a pace by RPE, not a fixed speed. Use a walk pace for recoveries.";
  else if(/bike/.test(id))settings="Aim for 70–90 rpm. Start easy at resistance 2–4/10; for hard intervals use about 5–7/10 and reduce to 2–3/10 for recovery.";
  else if(/elliptical/.test(id))settings="Use a smooth stride. Start around resistance 3–5/10; raise to 6–8/10 only for hard intervals, then return to 2–4/10.";
  else if(/stair-climber/.test(id))settings="Start around level 2–4/20; for hard intervals try 5–8/20 and return to 2–3/20. Stay tall and avoid leaning on the rails.";
  else if(/rowing/.test(id)||/rower/.test(id))settings="Easy strokes: 18–22 per minute; hard intervals: 26–30. Keep the damper near 3–5 (or drag factor about 100–120) and prioritize smooth strokes.";
  else if(/swim/.test(id))settings="Use a relaxed stroke and a pace that keeps breathing controlled. Rest at the wall; use shorter lengths if technique starts to fade.";
  else if(/jump-rope/.test(id))settings="Use small, quiet hops on a clear, level surface; choose a rope that reaches about chest height when folded under one foot.";
  else if(carry)settings="Use a kettlebell load that challenges your grip but lets you keep shoulders level and walk steadily; stop before posture changes.";
  else if(/hiking/.test(id))settings="Choose a safe route and keep the climb at RPE 3–5; shorten the route or take breaks on steeper sections.";
  else if(/dance|shadowboxing/.test(id))settings="Use a clear floor and keep the movement low-impact if needed; work at RPE 4–6 and stay able to control each step.";
  else settings="Use low-impact movements at a pace you can control; aim for RPE 3–5 and take short breaks before form changes.";

  const intensity=intense?`Work portions RPE ${veryHard?"9":"8–9"}/10; recovery portions RPE 2–3/10. Finish feeling challenged but in control.`:interval?"Hard portions RPE 7/10; recovery portions RPE 2–3/10.":tempo?"Work portions RPE 6/10; easy portions RPE 2–3/10.":recovery?"RPE 2–3/10. Keep this session restorative.":"Steady portions RPE 3–5/10; keep breathing controlled.";
  return {duration:minutes,difficulty:cardioDifficultyName(difficulty),warmup:`${warmup} minutes easy, gradually building pace`,main,cooldown:`${cooldown} minutes very easy, gradually slowing down`,intensity,settings};
}

function cardioPrescriptionMarkup(exercise,duration=30,compact=false,difficulty="moderate") {
  const plan=cardioPrescription(exercise,duration,difficulty);
  if(!plan)return "";
  const content=`<div><strong>Warm-up</strong><span>${escapeHTML(plan.warmup)}</span></div><div><strong>Main set</strong><span>${escapeHTML(plan.main)}</span></div><div><strong>Cool-down</strong><span>${escapeHTML(plan.cooldown)}</span></div><div><strong>Effort</strong><span>${escapeHTML(plan.intensity)}</span></div><div><strong>Settings</strong><span>${escapeHTML(plan.settings)}</span></div>`;
  return `<section class="cardio-prescription${compact?" compact":""}"><div class="row"><strong>${compact?"Cardio target":"Suggested cardio session"}</strong><span class="badge">${escapeHTML(plan.difficulty)} · ${plan.duration} min</span></div><div class="cardio-prescription-grid">${content}</div></section>`;
}

function withExerciseDetails(exercise) {
  const equipment = equipmentNeeded(exercise);
  const description=typeof exercise.description==="string"?exercise.description.trim():"";
  const instructions=Array.isArray(exercise.instructions)?exercise.instructions.map(step=>String(step).trim()).filter(Boolean):[];
  return {...exercise, description:description || exerciseDescription(exercise), specificEquipment:equipment, instructions:instructions.length?instructions:exerciseInstructions({...exercise,specificEquipment:equipment}), cardioPlan:cardioPrescription(exercise)};
}

function exerciseSearchText(exercise) {
  if (exerciseSearchTextCache.has(exercise)) return exerciseSearchTextCache.get(exercise);
  const text=normalizeSearchText([
    exercise.name,label(exercise.gear),label(exercise.pattern),...(exercise.muscles || []).map(label),
    exercise.specificEquipment,exercise.description,exercise.sourceBodyPart,exercise.sourceTarget,exercise.sourceEquipment
  ].join(" "));
  exerciseSearchTextCache.set(exercise,text);
  return text;
}

function normalizeSearchText(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
}

function editDistance(left,right) {
  const previousPrevious = [];
  let previous = Array.from({length:right.length+1},(_,index)=>index);
  for(let row=1;row<=left.length;row++){
    const current=[row];
    for(let column=1;column<=right.length;column++){
      current[column]=Math.min(current[column-1]+1,previous[column]+1,previous[column-1]+(left[row-1]===right[column-1]?0:1));
      if(row>1&&column>1&&left[row-1]===right[column-2]&&left[row-2]===right[column-1])current[column]=Math.min(current[column],previousPrevious[column-2]+1);
    }
    previousPrevious.splice(0,previousPrevious.length,...previous);
    previous=current;
  }
  return previous[right.length];
}

function tokenSimilarity(query,candidate) {
  if(query===candidate)return 1;
  if(query.length<3||candidate.length<3)return 0;
  if(candidate.startsWith(query)||query.startsWith(candidate))return 0.82+Math.min(query.length,candidate.length)/100;
  const distance=editDistance(query,candidate);
  const allowance=Math.max(query.length,candidate.length)>=8?2:1;
  return distance<=allowance?1-distance/Math.max(query.length,candidate.length):0;
}

function exerciseSearchScore(exercise,query) {
  const normalized=normalizeSearchText(query);
  if(!normalized)return 1;
  const text=exerciseSearchText(exercise);
  if(text.includes(normalized))return 1.2;
  const compactText=text.replace(/\s/g,"");
  if(compactText.includes(normalized.replace(/\s/g,"")))return 1.12;
  const queryTokens=normalized.split(" ").filter(token=>token.length>1);
  const corpusTokens=[...new Set(text.split(" ").filter(Boolean))];
  if(!queryTokens.length)return 0;
  const scores=queryTokens.map(token=>Math.max(0,...corpusTokens.map(candidate=>tokenSimilarity(token,candidate))));
  const coverage=scores.filter(score=>score>=0.45).length/queryTokens.length;
  if(coverage<0.5)return 0;
  return scores.reduce((sum,score)=>sum+score,0)/scores.length*0.88+coverage*0.12;
}

function searchExercises(query) {
  return data.library.map(exercise=>({exercise,score:exerciseSearchScore(exercise,query)}))
    .filter(result=>!String(query || "").trim()||result.score>=0.45)
    .sort((a,b)=>b.score-a.score||a.exercise.name.localeCompare(b.exercise.name))
    .map(result=>result.exercise);
}

function searchIsApproximate(query,found) {
  const terms=normalizeSearchText(query).split(" ").filter(term=>term.length>1);
  if(!terms.length||!found.length)return false;
  return !found.some(exercise=>{
    const fields=exerciseSearchText(exercise);
    const compact=fields.replace(/\s/g,"");
    if(compact.includes(terms.join("")))return true;
    const tokens=new Set(fields.split(" "));
    return terms.every(term=>[...tokens].some(token=>token===term||token.includes(term)));
  });
}
const defaultWeeklyDays = count => {
  const schedules = {
    1: ["Wednesday"],
    2: ["Monday", "Thursday"],
    3: ["Monday", "Wednesday", "Friday"],
    4: ["Monday", "Tuesday", "Thursday", "Saturday"],
    5: ["Monday", "Tuesday", "Thursday", "Friday", "Saturday"],
    6: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    7: weekDays
  };
  return [...(schedules[Math.max(1, Math.min(7, count))] || weekDays.slice(0, count))];
};
const scheduleLabel = days => days.map(day => day.weekday).join(", ");
const dateKey = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
const parseDateKey = value => { const [year,month,day]=String(value).split("-").map(Number); return new Date(year,month-1,day); };
const addDays = (value,count) => { const date=parseDateKey(value); date.setDate(date.getDate()+count); return dateKey(date); };
const weekdayForDate = value => weekDays[(parseDateKey(value).getDay()+6)%7];
const displayDate = value => parseDateKey(value).toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});
const fullDate = value => parseDateKey(value).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"});
const validDateKey = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && dateKey(parseDateKey(value)) === value;
const dayNumber = value => Date.parse(value + "T00:00:00Z") / 86400000;
const nextScheduleDate = day => {
  if(!day.scheduledDate)return null;
  const today=dateKey(new Date());
  if(day.scheduledDate>=today)return day.scheduledDate;
  const elapsed=dayNumber(today)-dayNumber(day.scheduledDate);
  return addDays(day.scheduledDate,Math.ceil(elapsed/7)*7);
};
const availabilityForWeek = start => {
  if (!validDateKey(start)) return [];
  return Array.from({length:7}, (_, index) => addDays(start, index)).filter(isAvailable);
};

function validAvailabilityRule(rule) {
  if (!rule || !validDateKey(rule.start) || (rule.end !== null && (!validDateKey(rule.end) || rule.end < rule.start))) return false;
  if (rule.type === "weekly") return Array.isArray(rule.weekdays) && rule.weekdays.length > 0 && rule.weekdays.every(day => weekDays.includes(day));
  return rule.type === "rolling" && Array.isArray(rule.pattern) && rule.pattern.length >= 2 && rule.pattern.length <= 60
    && rule.pattern.every(day => typeof day === "boolean") && rule.pattern.includes(true);
}

function ruleIncludes(date, rule = data.availabilityRule) {
  if (!rule || date < rule.start || (rule.end && date > rule.end)) return false;
  if (rule.type === "weekly") return rule.weekdays.includes(weekdayForDate(date));
  return rule.pattern[(dayNumber(date) - dayNumber(rule.start)) % rule.pattern.length];
}

function isAvailable(date) {
  return !data.unavailableDates.includes(date) && (data.availability.includes(date) || ruleIncludes(date));
}

function nextRuleDate(from, rule) {
  if (!rule) return null;
  const start = from > rule.start ? from : rule.start;
  const length = rule.type === "weekly" ? 7 : rule.pattern.length;
  for (let offset = 0; offset < length; offset++) {
    const date = addDays(start, offset);
    if (rule.end && date > rule.end) return null;
    if (ruleIncludes(date, rule)) return date;
  }
  return null;
}

function nextAvailableDate(from) {
  const manual = data.availability.find(date => date >= from && !data.unavailableDates.includes(date));
  let recurring = nextRuleDate(from, data.availabilityRule);
  while (recurring && data.unavailableDates.includes(recurring)) {
    recurring = nextRuleDate(addDays(recurring, 1), data.availabilityRule);
  }
  return manual && (!recurring || manual < recurring) ? manual : recurring;
}

// Count earlier slots without generating every date in a long-running rule.
function availableDateCount(start, before) {
  const rule = data.availabilityRule;
  let count = 0;
  if (rule) {
    const first = Math.max(dayNumber(start), dayNumber(rule.start));
    const end = Math.min(dayNumber(before), rule.end ? dayNumber(rule.end) + 1 : Infinity);
    if (end > first) {
      const length = rule.type === "weekly" ? 7 : rule.pattern.length;
      const date = start > rule.start ? start : rule.start;
      for (let offset = 0; offset < length && first + offset < end; offset++) {
        if (ruleIncludes(addDays(date, offset), rule)) count += Math.ceil((end - first - offset) / length);
      }
    }
  }
  const inWindow = date => date >= start && date < before;
  for (const date of data.availability) {
    if (inWindow(date) && !ruleIncludes(date) && !data.unavailableDates.includes(date)) count++;
  }
  for (const date of data.unavailableDates) {
    if (inWindow(date) && ruleIncludes(date)) count--;
  }
  return count;
}

function nextCalendarSessions(plan) {
  const today = dateKey(new Date());
  const start = plan.calendarStart > today ? plan.calendarStart : today;
  const sessions = Array(plan.days.length).fill(null);
  if (!sessions.length) return sessions;
  const first = ((plan.calendarOffset || 0) + availableDateCount(plan.calendarStart, start)) % sessions.length;
  upcomingAvailableDates(start, sessions.length).forEach((date, index) => {
    sessions[(first + index) % sessions.length] = date;
  });
  return sessions;
}

function upcomingAvailableDates(start, limit) {
  const dates = [];
  let from = start;
  for (let index = 0; index < limit; index++) {
    const date = nextAvailableDate(from);
    if (!date) break;
    dates.push(date);
    from = addDays(date, 1);
  }
  return dates;
}

function setAvailabilityRule(rule) {
  const today = dateKey(new Date());
  for (const plan of data.plans) {
    if (plan.calendarStart && plan.calendarStart < today && plan.days.length) {
      plan.calendarOffset = ((plan.calendarOffset || 0) + availableDateCount(plan.calendarStart, today)) % plan.days.length;
      plan.calendarStart = today;
    }
  }
  data.availabilityRule = rule;
}

function applyTheme() {
  const theme=data?.theme==="dark"?"dark":"light";
  document.documentElement.dataset.theme=theme;
  document.documentElement.style.colorScheme=theme;
  const themeColor=document.querySelector('meta[name="theme-color"]');
  if(themeColor)themeColor.content=theme==="dark"?"#171719":"#f7f5f3";
}

function normalizePlans() {
  let migrated = false;
  for (const key of ["availability", "unavailableDates"]) {
    const dates = Array.isArray(data[key]) ? data[key] : [];
    const normalized = [...new Set(dates.filter(validDateKey))].sort();
    if (dates !== data[key] || normalized.length !== dates.length || normalized.some((date,index) => date !== dates[index])) {
      data[key] = normalized;
      migrated = true;
    }
  }
  if (data.availabilityRule != null && !validAvailabilityRule(data.availabilityRule)) {
    data.availabilityRule = null;
    migrated = true;
  }
  if(data.theme!=="light"&&data.theme!=="dark"){data.theme="light";migrated=true;}
  data.plans.forEach(plan => {
    if (plan.calendarStart && !validDateKey(plan.calendarStart)) {
      delete plan.calendarStart;
      delete plan.calendarOffset;
      migrated = true;
    }
    const schedule = defaultWeeklyDays(plan.days.length);
    plan.days.forEach((day, index) => {
      if (!day.weekday) { day.weekday = schedule[index]; migrated = true; }
    });
    if (typeof plan.includeCardio !== "boolean") {
      plan.includeCardio = plan.days.some(day => day.items.some(item => item.exercise.pattern === "conditioning"));
      migrated = true;
    }
    if (!["easy","moderate","hard","very-hard"].includes(plan.cardioDifficulty)) {
      plan.cardioDifficulty = "moderate";
      migrated = true;
    }
  });
  if (migrated) persist();
}

async function start() {
  const [catalogResponse, exerciseLibraryResponse] = await Promise.all([fetch("./catalog.json"), fetch("./exercise-library.json")]);
  const [catalog, exerciseLibrary] = await Promise.all([catalogResponse.json(), exerciseLibraryResponse.json()]);
  const builtInLibrary = [...catalog, ...exerciseLibrary];
  try { data = JSON.parse(localStorage.getItem(storeKey)); } catch { data = null; }
  if (!data || !Array.isArray(data.library)) {
    data = {library: builtInLibrary, plans: [], goals: [], history: [], availability: [], unavailableDates: [], theme: "light", weightUnit: "lb", profile:{}};
  }
  const savedLibrary=data.library;
  const savedById=new Map(savedLibrary.map(exercise=>[exercise.id,exercise]));
  const catalogIds=new Set(builtInLibrary.map(exercise=>exercise.id));
  data.library=[...builtInLibrary.map(exercise=>withExerciseDetails({...exercise,...(savedById.get(exercise.id)||{})})),...savedLibrary.filter(exercise=>!catalogIds.has(exercise.id)).map(withExerciseDetails)];
  data.plans ||= [];
  data.goals ||= [];
  data.history ||= [];
  if(!data.profile||typeof data.profile!=="object"||Array.isArray(data.profile))data.profile={};
  persist();
  normalizePlans();
  let sharedLinkError = false;
  let openedSharedLink = false;
  const sharedUrl = queuedAppLaunchUrl || location.href;
  queuedAppLaunchUrl = null;
  const sharedToken = sharedPlanTokenFromUrl(sharedUrl);
  if (sharedToken) {
    try {
      stageSharedPlan(await decodeSharedPlanPayload(sharedToken));
      openedSharedLink = true;
    } catch {
      if (sharedUrl === location.href) clearSharedPlanHash();
      sharedLinkError = true;
    }
  }
  applyTheme();
  render();
  appReady = true;
  if (sharedLinkError) toast("That shared plan link could not be opened.");
  const handoffAttempt = new URL(location.href).searchParams.get("rep-atlas-handoff") === "1";
  if (handoffAttempt) {
    const cleanUrl = new URL(location.href);
    cleanUrl.searchParams.delete("rep-atlas-handoff");
    window.history.replaceState(null, "", cleanUrl.href);
  }
  if (openedSharedLink && !isStandaloneAppContext() && !handoffAttempt) showSharedPlanHandoff(sharedUrl);
  if (queuedAppLaunchUrl) {
    const launchUrl = queuedAppLaunchUrl;
    queuedAppLaunchUrl = null;
    void openSharedPlanLink(launchUrl);
  }
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
}

function render() {
  applyTheme();
  all(".tab").forEach(button => button.classList.toggle("active", button.dataset.tab === tab));
  if (tab === "plans") renderPlans();
  if (tab === "library") renderLibrary();
  if (tab === "log") renderHistory();
  if (tab === "progress") renderProgress();
  if (tab === "goals") renderGoals();
  if (tab === "profile") renderProfile();
}

function heading(title, subtitle) {
  return `<h1 class="page-title">${escapeHTML(title)}</h1><p class="lede">${escapeHTML(subtitle)}</p>`;
}

function renderPlans() {
  if (openPlanId && getPlan(openPlanId)) return renderPlanDetail(getPlan(openPlanId));
  openPlanId = null;
  app.innerHTML = `${heading("Your training", "Plans, cardio, and a steady way back after a missed day.")}
    <section class="card hero"><span class="eyebrow">Start with your goal</span><h2>Build a plan that fits your week.</h2><p>Choose your focus, split, equipment, and schedule. Adjust every session after.</p><button class="button primary" data-action="new-plan">Build a plan <span aria-hidden="true">→</span></button></section>
    ${renderAvailabilityCalendar()}
    <div class="row plans-list-heading"><h2 class="section-title">Saved plans</h2><button class="button small soft" data-action="import-shared-plan">Import shared plan</button></div>
    ${sharedImportDraft ? `<button class="card plan-card shared-plan-resume" data-open-plan="${escapeHTML(sharedImportDraft.id)}"><div class="row"><div><strong>Continue shared plan preview</strong><div class="subtle">${escapeHTML(sharedImportDraft.goal)} · not saved yet</div></div><span class="badge">Preview</span></div></button>` : ""}
    ${data.plans.length ? data.plans.map(plan => `<button class="card plan-card" data-open-plan="${escapeHTML(plan.id)}"><div class="row"><div><strong>${escapeHTML(plan.goal)}</strong><div class="subtle">${escapeHTML(plan.split)} · ${plan.days.length} sessions · ${plan.calendarStart ? "Follows calendar" : escapeHTML(scheduleLabel(plan.days)) + " weekly"}</div></div><span class="badge">${escapeHTML(plan.target)}</span></div></button>`).join("") : `<div class="card empty"><b>No plan saved yet</b>Your first plan will show up here.</div>`}
    <p class="safe-note">Your workout data stays in this browser on this phone. Use the arrow at the top to save a backup file.</p>`;
}

function renderAvailabilityCalendar() {
  const year=calendarMonth.getFullYear(),month=calendarMonth.getMonth();
  const first=new Date(year,month,1),offset=(first.getDay()+6)%7,count=new Date(year,month+1,0).getDate();
  const today=dateKey(new Date());
  const cells=Array(offset).fill('<span class="calendar-blank" aria-hidden="true"></span>');
  let availableCount = 0;
  let loggedCount = 0;
  for(let day=1;day<=count;day++){
    const key = dateKey(new Date(year, month, day));
    const past = key < today;
    const selected = !past && isAvailable(key);
    const loggedWorkouts=workoutsForDate(key);
    const loggedNames=loggedWorkouts.map(workout=>workout.name||"Workout");
    const hasLoggedWorkouts=loggedWorkouts.length>0;
    if(hasLoggedWorkouts)loggedCount+=loggedWorkouts.length;
    if (selected) availableCount++;
    const longDate=parseDateKey(key).toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"});
    const workoutSummary=hasLoggedWorkouts?`, ${loggedWorkouts.length} logged ${loggedWorkouts.length===1?"workout":"workouts"}: ${loggedNames.join(", ")}`:"";
    cells.push(`<button type="button" class="calendar-day ${selected?"selected":""}${hasLoggedWorkouts?" has-workout":""}" data-availability-date="${key}" ${hasLoggedWorkouts?`data-view-workout-day="${key}" title="${escapeHTML(loggedNames.join(", "))}"`:""} aria-label="${escapeHTML(longDate)}${selected?", available":""}${escapeHTML(workoutSummary)}" aria-pressed="${selected}" ${past&&!hasLoggedWorkouts?"disabled":""}><span class="calendar-day-number">${day}</span>${hasLoggedWorkouts?`<span class="calendar-workout-mark" aria-hidden="true">${loggedWorkouts.length>1?loggedWorkouts.length:"✓"}</span>`:""}</button>`);
  }
  while(cells.length<42)cells.push('<span class="calendar-blank" aria-hidden="true"></span>');
  const monthName=calendarMonth.toLocaleDateString(undefined,{month:"long",year:"numeric"});
  const currentMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1);
  const atCurrent=year===currentMonth.getFullYear()&&month===currentMonth.getMonth();
  const rule = data.availabilityRule;
  const hasEdits = [...data.availability, ...data.unavailableDates].some(date => date >= today);
  return `<section class="card availability-card">
    <div class="row calendar-heading"><div><h2 class="section-title">Availability calendar</h2><p class="subtle">Tap a date to change availability. Marked dates show your logged workouts.</p></div>
      <button type="button" class="button small soft" data-action="edit-availability">${rule ? "Edit repeat" : "Set repeat"}</button>
    </div>
    ${rule ? `<p class="subtle calendar-rule">${escapeHTML(availabilityRuleLabel(rule))}</p>` : ""}
    <div class="calendar-nav"><button type="button" class="button small soft" data-calendar-shift="-1" aria-label="Previous month" ${atCurrent?"disabled":""}>‹</button><strong>${escapeHTML(monthName)}</strong><button type="button" class="button small soft" data-calendar-shift="1" aria-label="Next month">›</button></div>
    <div class="calendar-grid calendar-weekdays">${weekDays.map(day=>`<span>${day.slice(0,3)}</span>`).join("")}</div>
    <div class="calendar-grid">${cells.join("")}</div>
    <div class="row calendar-footer"><span class="subtle">${availableCount} available ${availableCount === 1 ? "day" : "days"} this month${loggedCount?` · ${loggedCount} logged ${loggedCount===1?"workout":"workouts"}`:""}</span>
      ${hasEdits ? '<button type="button" class="text-button" data-action="clear-availability">Reset date edits</button>' : ""}
    </div>
  </section>`;
}

function workoutsForDate(date) {
  return data.history.filter(workout=>workoutDateKey(workout)===date).sort((a,b)=>new Date(a.date)-new Date(b.date));
}

function openWorkoutDay(date) {
  const workouts=workoutsForDate(date);
  showModal(`Workouts · ${fullDate(date)}`,workouts.length?workouts.map(workout=>historyCard(workout,false)).join(""):`<div class="card empty">No workouts logged on this day.</div>`);
}

function availabilityRuleLabel(rule) {
  const pattern = rule.type === "weekly"
    ? "Weekly on " + weekDays.filter(day => rule.weekdays.includes(day)).map(day => day.slice(0,3)).join(", ")
    : `Rolling every ${rule.pattern.length} days`;
  const dates = rule.end ? ` through ${fullDate(rule.end)}` : " with no end date";
  return `${pattern} from ${fullDate(rule.start)}${dates}`;
}

function openAvailabilityEditor() {
  const rule = data.availabilityRule;
  const pattern = rule?.type === "rolling" ? rule.pattern : [true, false];
  const type = rule?.type || "weekly";
  const monthStart = dateKey(calendarMonth);
  const today = dateKey(new Date());
  const start = rule?.start || (monthStart > today ? monthStart : today);
  showModal("Repeat availability", `<form id="availability-form">
    <div class="field"><label for="availability-type">Repeat pattern</label>
      <select id="availability-type" name="type"><option value="weekly">Same weekdays each week</option><option value="rolling" ${type === "rolling" ? "selected" : ""}>Rolling cycle</option></select>
    </div>
    <div class="field"><label for="availability-start">Starts on</label><input id="availability-start" name="start" type="date" value="${start}" required></div>
    <fieldset class="repeat-options field" id="weekly-availability">
      <legend class="field-label">Days you can train</legend>
      ${checkedOptions(weekDays, rule?.weekdays || [], "weekdays")}
    </fieldset>
    <fieldset class="repeat-options field" id="rolling-availability">
      <legend class="field-label">Rolling cycle</legend>
      <label for="cycle-length">Days in a cycle</label>
      <select id="cycle-length" name="cycleLength">${Array.from({length:59}, (_, index) => index + 2).map(length => `<option ${length === pattern.length ? "selected" : ""}>${length}</option>`).join("")}</select>
      <span class="subtle">Day 1 is your start date. Tap the days you can train.</span>
      <div class="cycle-grid">${Array.from({length:60}, (_, index) => `<label class="cycle-day"><input type="checkbox" name="cycleDay" value="${index}" ${pattern[index] ? "checked" : ""}><span>Day ${index + 1}<small class="cycle-off" aria-hidden="true">Off</small><small class="cycle-on" aria-hidden="true">Train</small></span></label>`).join("")}</div>
    </fieldset>
    <div class="field"><label for="availability-duration">Repeats until</label>
      <select id="availability-duration" name="duration"><option value="forever">No end date</option><option value="date" ${rule?.end ? "selected" : ""}>Specific date</option></select>
    </div>
    <div class="field" id="availability-end-field"><label for="availability-end">Last date (inclusive)</label><input id="availability-end" name="end" type="date" value="${rule?.end || ""}"></div>
    <div class="modal-actions"><button class="button soft" type="button" data-close>Cancel</button><button class="button primary" type="submit">Save repeat</button></div>
    ${rule ? '<button class="text-button repeat-remove" type="button" data-action="remove-availability-rule">Remove repeating schedule</button>' : ""}
  </form>`);
  updateAvailabilityEditor(document.querySelector("#availability-form"));
}

function updateAvailabilityEditor(form) {
  const rolling = form.elements.type.value === "rolling";
  const end = form.elements.end;
  const limited = form.elements.duration.value === "date";
  for (const [id, active] of [["weekly-availability", !rolling], ["rolling-availability", rolling]]) {
    const field = form.querySelector("#" + id);
    field.hidden = !active;
    field.disabled = !active;
  }
  for (const day of form.querySelectorAll('[name="cycleDay"]')) {
    day.disabled = Number(day.value) >= Number(form.elements.cycleLength.value);
    day.parentElement.hidden = day.disabled;
  }
  form.querySelector("#availability-end-field").hidden = !limited;
  end.required = limited;
  end.disabled = !limited;
  end.min = form.elements.start.value;
}

function targetFor(text) {
  const value = normalizeSearchText(text);
  if (/strength|strong|powerlift|heavier lifts|increase my lifts|1rm|power/.test(value)) return "Get stronger";
  if (/muscle|hypertrophy|bulk|build size|gain size|size and strength/.test(value)) return "Build muscle";
  if (goalRequestsCardio(value) || /fat loss|lose weight|weight loss|\b(?:lose|drop|reduce|cut|shed)\s+\d+(?:\s+\d+)?\s*(?:lbs?|pounds?|kgs?|kilograms?)\b/.test(value)) return "Improve endurance";
  return "General fitness";
}

function goalRequestsCardio(text) {
  const value = normalizeSearchText(text);
  return /cardio|endurance|stamina|conditioning|aerobic|gas tank|work capacity|interval|5k|running|\brun\b|cycling|\bbike\b|swimming|\bswim\b|job test|physical test|firefighter|military|police|tactical|ruck|fat loss|lose weight|weight loss|\b(?:lose|drop|reduce|cut|shed)\s+\d+(?:\s+\d+)?\s*(?:lbs?|pounds?|kgs?|kilograms?)\b/.test(value);
}

function focusFor(text) {
  const value = ` ${normalizeSearchText(text)} `;
  const has = (...phrases) => phrases.some(phrase => value.includes(` ${normalizeSearchText(phrase)} `));
  const selected = new Set();
  const include = (...items) => items.forEach(item => selected.add(item));
  if (has("chest", "pec", "pecs", "pectorals")) include("chest");
  if (has("shoulder", "shoulders", "delt", "delts")) include("shoulders");
  if (has("bicep", "biceps")) include("biceps");
  if (has("tricep", "triceps")) include("triceps");
  if (has("forearm", "forearms")) include("forearms");
  if (has("abs", "abdominal", "abdominals", "core")) include("abs");
  if (has("oblique", "obliques")) include("obliques");
  if (has("serratus")) include("serratus");
  if (has("trap", "traps", "trapezius")) include("traps");
  if (has("upper back", "rhomboid", "rhomboids")) include("upperBack");
  if (has("lat", "lats", "latissimus")) include("lats");
  if (has("lower back", "lumbar", "erectors")) include("lowerBack");
  if (has("glute", "glutes", "butt")) include("glutes");
  if (has("quad", "quads", "quadriceps")) include("quads");
  if (has("adductor", "adductors", "inner thigh")) include("adductors");
  if (has("hamstring", "hamstrings")) include("hamstrings");
  if (has("calf", "calves")) include("calves");
  if (has("arm", "arms", "arm day", "arm workout")) include("biceps", "triceps", "forearms");
  if (has("leg", "legs", "leg day", "lower body", "lower-body")) include("glutes", "quads", "adductors", "hamstrings", "calves");
  if (has("upper body", "upper-body")) include("chest", "shoulders", "biceps", "triceps", "forearms", "upperBack", "lats");
  if (has("back")) include("upperBack", "lats", "lowerBack", "traps");
  if (has("deadlift", "romanian deadlift", "posterior chain", "hamstring dominant", "hip hinge")) include("glutes", "hamstrings", "lowerBack");
  if (has("squat", "running", "run training", "run conditioning", "lunge")) include("quads", "glutes", "calves");
  if (has("bench", "bench press", "push up", "pushup")) include("chest", "triceps", "shoulders");
  if (has("pull up", "pullup", "row workout")) include("lats", "upperBack", "biceps");
  return muscles.filter(muscle => selected.has(muscle));
}

function cardioPreferenceScore(exercise,difficulty,style="") {
  const id=String(exercise.id||"").toLowerCase(),name=String(exercise.name||"").toLowerCase();
  if(exercise.pattern!=="conditioning")return 0;
  const interval=/(interval|tempo|hill|hiit|power|sprint|threshold)/.test(id+" "+name);
  const gentle=/(easy|recovery|walk|steady|long-run|hiking)/.test(id+" "+name);
  const power=/(skierg|row|erg|air bike|assault bike|sprint|power)/.test(id+" "+name);
  let score=0;
  if(style==="intervals")score+=(interval?8:0)-(gentle?4:0);
  if(style==="steady")score+=(gentle?7:0)-(interval?3:0);
  if(style==="power")score+=(power?8:0)+(interval?3:0)-(gentle?5:0);
  if(difficulty==="hard")score+=(interval?4:0)-(gentle?4:0);
  if(difficulty==="very-hard")score+=(interval?6:0)-(gentle?7:0);
  if(difficulty==="easy")score+=(gentle?8:0)-(interval?8:0);
  if(difficulty==="moderate"&&!style)score+=gentle?2:0;
  return score;
}

function planSlot(pattern,role,focus=[],style="") {
  return {pattern,role,focus,style};
}

function sessionBlueprint(split,index,cardioDifficulty,count) {
  const fullBody=[
    {name:"Full body A · squat emphasis",slots:[planSlot("squat","main",["quads","glutes"]),planSlot("push","main",["chest"]),planSlot("pull","main",["lats","upperBack"]),planSlot("hinge","accessory",["hamstrings","glutes"]),planSlot("core","accessory",["abs"])]},
    {name:"Full body B · hinge emphasis",slots:[planSlot("hinge","main",["glutes","hamstrings"]),planSlot("pull","main",["lats"]),planSlot("squat","accessory",["glutes","adductors"]),planSlot("push","accessory",["shoulders","triceps"]),planSlot("core","accessory",["obliques"])]},
    {name:"Full body C · upper balance",slots:[planSlot("push","main",["shoulders","chest"]),planSlot("pull","main",["upperBack","traps"]),planSlot("squat","accessory",["quads"]),planSlot("hinge","accessory",["hamstrings","lowerBack"]),planSlot("core","accessory",["abs","obliques"])]}
  ];
  const upper=[
    {name:"Upper A · chest and rows",slots:[planSlot("push","main",["chest"]),planSlot("pull","main",["upperBack"]),planSlot("push","accessory",["shoulders"]),planSlot("pull","accessory",["biceps","lats"]),planSlot("core","accessory",["abs"])]},
    {name:"Upper B · shoulders and lats",slots:[planSlot("pull","main",["lats"]),planSlot("push","main",["shoulders"]),planSlot("pull","accessory",["traps","upperBack"]),planSlot("push","accessory",["triceps","chest"]),planSlot("core","accessory",["obliques"])]}
  ];
  const lower=[
    {name:"Lower A · quads and hamstrings",slots:[planSlot("squat","main",["quads"]),planSlot("hinge","main",["hamstrings"]),planSlot("squat","accessory",["glutes","adductors"]),planSlot("hinge","accessory",["glutes"]),planSlot("core","accessory",["abs"])]},
    {name:"Lower B · glutes and single-leg work",slots:[planSlot("hinge","main",["glutes"]),planSlot("squat","main",["glutes","quads"]),planSlot("hinge","accessory",["hamstrings","lowerBack"]),planSlot("squat","accessory",["calves","adductors"]),planSlot("core","accessory",["obliques"])]}
  ];
  const push=[
    {name:"Push A · chest focus",slots:[planSlot("push","main",["chest"]),planSlot("push","main",["shoulders"]),planSlot("push","accessory",["triceps"]),planSlot("push","accessory",["chest"]),planSlot("core","accessory",["abs"])]},
    {name:"Push B · shoulders and triceps",slots:[planSlot("push","main",["shoulders"]),planSlot("push","main",["chest"]),planSlot("push","accessory",["triceps"]),planSlot("push","accessory",["shoulders"]),planSlot("core","accessory",["obliques"])]}
  ];
  const pull=[
    {name:"Pull A · lats and rows",slots:[planSlot("pull","main",["lats"]),planSlot("pull","main",["upperBack"]),planSlot("pull","accessory",["biceps"]),planSlot("pull","accessory",["traps","shoulders"]),planSlot("core","accessory",["abs"])]},
    {name:"Pull B · upper back and arms",slots:[planSlot("pull","main",["upperBack","traps"]),planSlot("pull","main",["lats"]),planSlot("pull","accessory",["biceps"]),planSlot("pull","accessory",["forearms"]),planSlot("core","accessory",["obliques"])]}
  ];
  const legs=[
    {name:"Legs A · knee and hip strength",slots:[planSlot("squat","main",["quads"]),planSlot("hinge","main",["hamstrings"]),planSlot("squat","accessory",["glutes","adductors"]),planSlot("hinge","accessory",["glutes"]),planSlot("core","accessory",["abs"])]},
    {name:"Legs B · posterior and unilateral work",slots:[planSlot("hinge","main",["glutes","hamstrings"]),planSlot("squat","main",["glutes","quads"]),planSlot("hinge","accessory",["hamstrings"]),planSlot("squat","accessory",["calves","adductors"]),planSlot("core","accessory",["obliques"])]}
  ];
  const balanced={name:"Full body balance",slots:[planSlot("push","accessory",["chest","shoulders"]),planSlot("pull","accessory",["upperBack","lats"]),planSlot("squat","accessory",["glutes","quads"]),planSlot("hinge","accessory",["hamstrings"]),planSlot("core","accessory",["abs"])]};
  if(split==="Full body")return fullBody[index%fullBody.length];
  if(split==="Upper / lower"){
    if(count===1)return fullBody[index%fullBody.length];
    if(count===3)return [upper[0],lower[0],balanced][index%3];
    if(count===5)return [upper[0],lower[0],upper[1],lower[1],balanced][index%5];
    return (index%2===0?upper:lower)[Math.floor(index/2)%2];
  }
  if(split==="Push / pull / legs"){
    if(count===1)return {...fullBody[0],name:"PPL adapted · full-body base"};
    if(count===2)return [
      {name:"PPL adapted · push and quads",slots:[planSlot("push","main",["chest"]),planSlot("pull","main",["upperBack"]),planSlot("squat","main",["quads"]),planSlot("hinge","accessory",["glutes"]),planSlot("core","accessory",["abs"])]},
      {name:"PPL adapted · pull and posterior chain",slots:[planSlot("pull","main",["lats"]),planSlot("push","accessory",["shoulders"]),planSlot("hinge","main",["hamstrings","glutes"]),planSlot("squat","accessory",["quads"]),planSlot("core","accessory",["obliques"])]}
    ][index%2];
    if(count===4)return [push[0],pull[0],legs[0],{name:"PPL complement · full-body accessories",slots:balanced.slots}][index%4];
    if(count===5)return [push[0],pull[0],legs[0],upper[1],lower[1]][index%5];
    return [push,pull,legs][index%3][Math.floor(index/3)%2];
  }
  const cardioStyles=cardioDifficulty==="easy"?["steady","steady","intervals"]:cardioDifficulty==="moderate"?["steady","intervals","power"]:["intervals","power","intervals"];
  const style=cardioStyles[index%cardioStyles.length];
  return {name:`Cardio · ${style==="steady"?"aerobic base":style==="power"?"power intervals":"interval focus"}`,slots:[planSlot("conditioning","main",[],style)]};
}

function exerciseArchetype(exercise) {
  const name=normalizeSearchText(exercise.name);
  const pattern=exercise.pattern;
  const isolation=/curl|raise|fly|crossover|pushdown|kickback|calf raise|leg extension|leg curl|shrug|wrist|adduction|abduction|pressdown|extension/.test(name);
  let focus="",family=pattern;
  if(pattern==="push"){
    focus=/tricep|pushdown|kickback|extension/.test(name)?"triceps":/shoulder|overhead|lateral|front raise|pike/.test(name)?"shoulders":"chest";
    family=`push-${focus}-${/fly|crossover|pec deck/.test(name)?"fly":isolation?"isolation":"press"}`;
  }else if(pattern==="pull"){
    focus=/curl/.test(name)?"biceps":/face pull|rear delt|reverse fly|pull apart/.test(name)?"shoulders":/pulldown|pull up|chin up|lat/.test(name)?"lats":/shrug/.test(name)?"traps":"upperBack";
    family=`pull-${focus}-${/row/.test(name)?"row":/pulldown|pull up|chin up/.test(name)?"vertical":isolation?"isolation":"compound"}`;
  }else if(pattern==="squat"){
    focus=/calf raise/.test(name)?"calves":/adductor|cossack/.test(name)?"adductors":/glute|hip thrust/.test(name)?"glutes":/lunge|split squat|step up/.test(name)?"glutes":"quads";
    family=`squat-${/lunge|split squat|step up|cossack/.test(name)?"unilateral":focus}-${isolation?"isolation":"compound"}`;
  }else if(pattern==="hinge"){
    focus=/back extension|hyperextension/.test(name)?"lowerBack":/leg curl|hamstring/.test(name)?"hamstrings":/glute|hip thrust|bridge/.test(name)?"glutes":"hamstrings";
    family=`hinge-${focus}-${isolation?"isolation":"compound"}`;
  }else if(pattern==="core"){
    focus=/wood chop|russian twist|side bend|oblique/.test(name)?"obliques":"abs";
    family=`core-${/plank|pallof|anti/.test(name)?"stability":focus}`;
  }else if(pattern==="conditioning"){
    focus="conditioning";
    family=`cardio-${exercise.gear}-${/bike/.test(name)?"bike":/row|erg/.test(name)?"row":/run|treadmill/.test(name)?"run":/skierg|ski erg/.test(name)?"ski":/jump rope/.test(name)?"rope":"mixed"}`;
  }
  return {focus,family,isolation};
}

function variationProfile(variation) {
  return [
    {name:"Balanced",window:4,focusWeight:5,compoundBonus:3,isolationBonus:3,novelty:2},
    {name:"Compound focus",window:5,focusWeight:4,compoundBonus:9,isolationBonus:-3,novelty:2},
    {name:"Target muscle focus",window:5,focusWeight:10,compoundBonus:2,isolationBonus:7,novelty:2},
    {name:"Extra variety",window:12,focusWeight:5,compoundBonus:2,isolationBonus:5,novelty:9}
  ][Math.max(0,Math.min(3,Number(variation)||0))];
}

function scoreExerciseForSlot(exercise,slot,{focus,profile,difficulty,use,familyUse,dayFamilies,goal}) {
  const archetype=exerciseArchetype(exercise);
  const primary=exercisePrimaryMuscles(exercise);
  const secondary=exerciseSecondaryMuscles(exercise);
  const userPrimary=primary.filter(muscle=>focus.includes(muscle)).length;
  const userSecondary=secondary.filter(muscle=>focus.includes(muscle)).length;
  const slotPrimary=primary.filter(muscle=>slot.focus.includes(muscle)).length;
  const slotSecondary=secondary.filter(muscle=>slot.focus.includes(muscle)).length;
  let score=userPrimary*profile.focusWeight+userSecondary*2+slotPrimary*7+slotSecondary*3;
  if(slot.role==="main")score+=archetype.isolation?profile.isolationBonus-5:profile.compoundBonus+4;
  else score+=archetype.isolation?profile.isolationBonus:1;
  if(dayFamilies.has(archetype.family))score-=12;
  score-=(familyUse[archetype.family]||0)*profile.novelty;
  score-=(use[exercise.id]||0)*28;
  score+=goalExercisePreference(exercise,goal);
  score+=cardioPreferenceScore(exercise,difficulty,slot.style);
  return score;
}

function goalExercisePreference(exercise,goal="") {
  const request=normalizeSearchText(goal);
  const name=normalizeSearchText(`${exercise.name} ${exercise.id}`);
  const preferences=[
    [["ski erg","skierg"],["ski erg","skierg"]],
    [["assault bike","air bike","fan bike"],["assault bike","air bike","fan bike"]],
    [["rower","rowing","rowing erg","rowing machine"],["row","erg"]],
    [["treadmill","running","run training"],["treadmill","run"]],
    [["stair climber","stairmaster","stairs"],["stair climber","step mill"]],
    [["jump rope","skipping"],["jump rope"]],
    [["bench press","bench"],["bench press","chest press"]],
    [["deadlift","romanian deadlift","rdl"],["deadlift","romanian deadlift"]],
    [["squat","squats"],["squat","leg press"]],
    [["pull up","pullup","chin up"],["pull up","pullup","chin up"]],
    [["hip thrust","glute bridge"],["hip thrust","glute bridge"]],
    [["farmer carry","loaded carry","work capacity"],["farmer carry","suitcase carry"]]
  ];
  let score=0;
  for(const [requests,matches] of preferences){
    if(requests.some(term=>request.includes(normalizeSearchText(term)))&&matches.some(term=>name.includes(normalizeSearchText(term))))score+=14;
  }
  return score;
}

function choosePlanExercise(pool,slot,context) {
  if(!pool.length)return null;
  const unused=pool.filter(exercise=>!context.use[exercise.id]);
  const candidates=unused.length?unused:pool;
  const ranked=candidates.map(exercise=>({exercise,score:scoreExerciseForSlot(exercise,slot,context)}))
    .sort((a,b)=>b.score-a.score||a.exercise.name.localeCompare(b.exercise.name));
  const window=Math.min(ranked.length,context.profile.window);
  return ranked[Math.floor(Math.random()*window)].exercise;
}

function progressionGuidance(target,goal,split,cardioDifficulty) {
  const focus=focusFor(goal).map(label).join(", ");
  const focusNote=focus?` Priority areas: ${focus}.`:" The selected split keeps the major movement patterns balanced.";
  if(split==="Cardio"){
    const effort=cardioDifficultyName(cardioDifficulty).toLowerCase();
    return `Cardio focus (${effort}): follow the work and recovery intervals shown for each session. Build capacity by adding a small amount of time or one interval at a time, and keep recovery periods easy enough to repeat the next session.`;
  }
  if(target==="Get stronger")return `Strength focus: use a controlled load that leaves about 1–3 good repetitions in reserve on work sets. Rest fully between main lifts. When every set reaches the prescribed reps with clean form in two sessions, raise the load by the smallest practical amount.${focusNote}`;
  if(target==="Build muscle")return `Muscle-building focus: use a smooth full range you can control and finish most sets with about 1–3 repetitions in reserve. Once you reach the target reps on every set in two sessions, increase the load slightly.${focusNote}`;
  if(target==="Improve endurance")return `Endurance focus: keep strength repetitions controlled and build cardio gradually. Increase only one variable at a time—pace, interval rounds, or total minutes—and keep easier sessions genuinely comfortable.${focusNote}`;
  return `General fitness focus: keep repetitions controlled and leave a few good repetitions in reserve. Add a small amount of load or repetitions after the current prescription feels repeatable with solid form.${focusNote}`;
}

function exercisePrescription(exercise,target,role,difficulty) {
  if(exercise.pattern==="conditioning")return {sets:1,reps:cardioDurationFor(exercise,difficulty),restSeconds:0,unit:"min"};
  const timed=/plank|hold|wall sit/i.test(exercise.name);
  const archetype=exerciseArchetype(exercise);
  const main=role==="main";
  if(timed)return {sets:3,reps:target==="Improve endurance"?45:30,restSeconds:60,unit:"sec"};
  if(target==="Get stronger")return archetype.isolation
    ? {sets:3,reps:10,restSeconds:75,unit:"reps"}
    : main?{sets:4,reps:5,restSeconds:180,unit:"reps"}:{sets:3,reps:8,restSeconds:120,unit:"reps"};
  if(target==="Build muscle")return archetype.isolation
    ? {sets:3,reps:12,restSeconds:75,unit:"reps"}
    : main?{sets:4,reps:8,restSeconds:120,unit:"reps"}:{sets:3,reps:10,restSeconds:90,unit:"reps"};
  if(target==="Improve endurance")return archetype.isolation
    ? {sets:2,reps:15,restSeconds:60,unit:"reps"}
    : main?{sets:3,reps:12,restSeconds:75,unit:"reps"}:{sets:2,reps:12,restSeconds:60,unit:"reps"};
  return archetype.isolation
    ? {sets:2,reps:12,restSeconds:60,unit:"reps"}
    : main?{sets:3,reps:8,restSeconds:90,unit:"reps"}:{sets:2,reps:10,restSeconds:75,unit:"reps"};
}

function planItemSummary(item) {
  const timed=/plank|hold|wall sit/i.test(item.exercise.name);
  const unit=item.exercise.pattern==="conditioning"?"min":timed?"sec":"reps";
  const work=`${item.sets} × ${item.reps} ${unit}`;
  if(item.exercise.pattern==="conditioning")return `${work} · ${String(item.cardioStyle||"cardio").replace(/^./,letter=>letter.toUpperCase())}`;
  const seconds=Number(item.restSeconds)||0;
  const rest=seconds?`${seconds>=120&&seconds%60===0?`${seconds/60} min`:`${seconds} sec`} rest`:"rest as needed";
  return `${item.role==="main"?"Main lift":item.role==="accessory"?"Accessory":"Exercise"} · ${work} · ${rest}`;
}

function makePlan({goal, overallGoal = "", generationGoal = "", target, split, count, variation, gear = [], focus = [], weekdays = defaultWeeklyDays(count), scheduledDates = [], includeCardio = false, startIndex = 0, cardioDifficulty = "moderate"}) {
  const goalContext=generationGoal||[overallGoal,goal].filter(Boolean).join(". ");
  focus=Array.isArray(focus)&&focus.length?focus:focusFor(goalContext);
  const days=[];
  const use={};
  const familyUse={};
  const wantsCardio=split==="Cardio"||includeCardio||target==="Improve endurance"||goalRequestsCardio(goalContext);
  const profile=variationProfile(variation);
  const available=data.library.filter(exercise=>gear.includes(exercise.gear)||(wantsCardio&&["bodyweight","cardio"].includes(exercise.gear)));
  for(let index=0;index<count;index++){
    const blueprint=sessionBlueprint(split,index+startIndex,cardioDifficulty,count);
    const slots=[...blueprint.slots];
    if(wantsCardio&&split!=="Cardio"){
      const cardioStyle=cardioDifficulty==="easy"?"steady":cardioDifficulty==="moderate"?["steady","intervals","power"][index%3]:["intervals","power","intervals"][index%3];
      slots.push(planSlot("conditioning","main",[],cardioStyle));
    }
    const dayFamilies=new Set();
    const items=[];
    for(const slot of slots){
      const pool=available.filter(exercise=>exercise.pattern===slot.pattern);
      const picked=choosePlanExercise(pool,slot,{focus,profile,difficulty:cardioDifficulty,use,familyUse,dayFamilies,goal:goalContext});
      if(!picked)continue;
      const archetype=exerciseArchetype(picked);
      const prescription=exercisePrescription(picked,target,slot.role,cardioDifficulty);
      use[picked.id]=(use[picked.id]||0)+1;
      familyUse[archetype.family]=(familyUse[archetype.family]||0)+1;
      dayFamilies.add(archetype.family);
      items.push({id:uid(),exercise:picked,role:slot.role,cardioStyle:slot.style||"",sets:prescription.sets,reps:prescription.reps,restSeconds:prescription.restSeconds});
    }
    days.push({id:uid(),name:`Day ${index+1} · ${blueprint.name}`,weekday:weekdays[index]||defaultWeeklyDays(count)[index],scheduledDate:scheduledDates[index]||null,items});
  }
  return {id:uid(),goal,overallGoal,target,split,focus,cardioDifficulty,variation:Number(variation)||0,variationName:profile.name,progressionGuidance:progressionGuidance(target,goalContext,split,cardioDifficulty),includeCardio:wantsCardio,days};
}

function sharedExerciseDetails(exercise) {
  return {
    id: String(exercise.id || ""),
    name: String(exercise.name || ""),
    pattern: exercise.pattern,
    gear: exercise.gear,
    muscles: Array.isArray(exercise.muscles) ? [...exercise.muscles] : [],
    primaryMuscles: Array.isArray(exercise.primaryMuscles) ? [...exercise.primaryMuscles] : [],
    secondaryMuscles: Array.isArray(exercise.secondaryMuscles) ? [...exercise.secondaryMuscles] : [],
    description: String(exercise.description || ""),
    specificEquipment: String(exercise.specificEquipment || ""),
    instructions: Array.isArray(exercise.instructions) ? [...exercise.instructions] : [],
    muscleSides: exercise.muscleSides && typeof exercise.muscleSides === "object" ? {...exercise.muscleSides} : undefined,
    muscleLaterality: exercise.muscleLaterality && typeof exercise.muscleLaterality === "object" ? {...exercise.muscleLaterality} : undefined,
    sides: exercise.sides && typeof exercise.sides === "object" ? {...exercise.sides} : undefined,
    laterality: typeof exercise.laterality === "string" ? exercise.laterality : undefined,
    side: typeof exercise.side === "string" ? exercise.side : undefined
  };
}

function sharedPlanDocument(plan) {
  return {
    format: "rep-atlas-plan",
    version: 1,
    plan: {
      goal: String(plan.goal || "Shared workout plan"),
      target: plan.target,
      split: plan.split,
      focus: Array.isArray(plan.focus) ? [...plan.focus] : [],
      variation: Number(plan.variation) || 0,
      variationName: String(plan.variationName || ""),
      includeCardio: Boolean(plan.includeCardio),
      cardioDifficulty: plan.cardioDifficulty,
      days: (plan.days || []).map(day => ({
        name: String(day.name || "Workout day"),
        weekday: day.weekday,
        items: (day.items || []).map(item => ({
          exercise: sharedExerciseDetails(item.exercise),
          role: item.role,
          cardioStyle: item.cardioStyle,
          sets: item.sets,
          reps: item.reps,
          restSeconds: item.restSeconds
        }))
      }))
    }
  };
}

function importSharedPlan(documentData, {deferLibrary = false} = {}) {
  if (!documentData || documentData.format !== "rep-atlas-plan" || documentData.version !== 1 || !documentData.plan || typeof documentData.plan !== "object") {
    throw new Error("This file is not a supported Rep Atlas plan.");
  }
  const source = documentData.plan;
  if (!Array.isArray(source.days) || source.days.length < 1 || source.days.length > 7) throw new Error("The shared plan has an invalid number of workout days.");
  const sourceItems = source.days.map(day => Array.isArray(day?.items) ? day.items : null);
  const totalItems = sourceItems.reduce((count, items) => count + (items?.length || 0), 0);
  if (sourceItems.some(items => !items || items.length < 1 || items.length > 20) || totalItems > 100) throw new Error("The shared plan has invalid workout details.");

  const allowedTargets = ["Build muscle", "Get stronger", "Improve endurance", "General fitness"];
  const allowedSplits = ["Full body", "Upper / lower", "Push / pull / legs", "Cardio"];
  const target = allowedTargets.includes(source.target) ? source.target : "General fitness";
  const split = allowedSplits.includes(source.split) ? source.split : "Full body";
  const cardioDifficulty = ["easy", "moderate", "hard", "very-hard"].includes(source.cardioDifficulty) ? source.cardioDifficulty : "moderate";
  const safeText = (value, max, fallback = "") => typeof value === "string" ? value.trim().slice(0, max) : fallback;
  const safeMuscles = value => Array.isArray(value) ? [...new Set(value.filter(muscle => muscles.includes(muscle)))] : [];
  const defaultDays = defaultWeeklyDays(source.days.length);
  const claimedWeekdays = new Set();
  const exerciseIds = new Map();
  const newExercises = [];

  function getSharedExercise(shared) {
    if (!shared || typeof shared !== "object" || Array.isArray(shared)) throw new Error("A shared plan contains an invalid exercise.");
    const sourceId = safeText(shared.id, 180);
    if (sourceId && exerciseIds.has(sourceId)) return exerciseIds.get(sourceId);
    const existing = sourceId && data.library.find(exercise => exercise.id === sourceId);
    if (existing) {
      if (sourceId) exerciseIds.set(sourceId, existing);
      return existing;
    }
    const name = safeText(shared.name, 120);
    if (!name) throw new Error("A shared plan contains an exercise without a name.");
    const pattern = Object.hasOwn(patternNames, shared.pattern) ? shared.pattern : "core";
    const gear = gearOptions.includes(shared.gear) ? shared.gear : "other";
    const primaryMuscles = safeMuscles(shared.primaryMuscles);
    const secondaryMuscles = safeMuscles(shared.secondaryMuscles).filter(muscle => !primaryMuscles.includes(muscle));
    const targetMuscles = [...new Set([...safeMuscles(shared.muscles), ...primaryMuscles, ...secondaryMuscles])];
    if (!targetMuscles.length) throw new Error(`The shared exercise “${name}” has no target muscles.`);
    const muscleSides = value => value && typeof value === "object" && !Array.isArray(value)
      ? Object.fromEntries(Object.entries(value).filter(([muscle, side]) => muscles.includes(muscle) && typeof side === "string" && side.length <= 30))
      : undefined;
    const sideValue = value => typeof value === "string" && value.length <= 30 ? value : undefined;
    const exercise = withExerciseDetails({
      id: uid(), name, pattern, gear, muscles: targetMuscles, primaryMuscles, secondaryMuscles,
      description: safeText(shared.description, 800),
      specificEquipment: safeText(shared.specificEquipment, 300),
      instructions: Array.isArray(shared.instructions) ? shared.instructions.slice(0, 12).map(step => safeText(step, 300)).filter(Boolean) : [],
      muscleSides: muscleSides(shared.muscleSides),
      muscleLaterality: muscleSides(shared.muscleLaterality),
      sides: muscleSides(shared.sides),
      laterality: sideValue(shared.laterality),
      side: sideValue(shared.side)
    });
    newExercises.push(exercise);
    if (sourceId) exerciseIds.set(sourceId, exercise);
    return exercise;
  }

  const days = source.days.map((day, index) => {
    const preferredWeekday = weekDays.includes(day.weekday) && !claimedWeekdays.has(day.weekday) ? day.weekday : defaultDays.find(value => !claimedWeekdays.has(value));
    const weekday = preferredWeekday || defaultDays[index];
    claimedWeekdays.add(weekday);
    return {
      id: uid(),
      name: safeText(day.name, 80, `Day ${index + 1}`) || `Day ${index + 1}`,
      weekday,
      scheduledDate: null,
      items: day.items.map(item => {
        if (!item || typeof item !== "object") throw new Error("A shared plan contains an invalid exercise prescription.");
        const sets = Math.max(1, Math.min(10, Math.round(Number(item.sets) || 3)));
        const reps = Math.max(1, Math.min(300, Math.round(Number(item.reps) || 10)));
        const restSeconds = Math.max(0, Math.min(900, Math.round(Number(item.restSeconds) || 0)));
        const role = ["main", "accessory", "exercise"].includes(item.role) ? item.role : "accessory";
        const cardioStyle = ["steady", "intervals", "power"].includes(item.cardioStyle) ? item.cardioStyle : "";
        return {id: uid(), exercise: getSharedExercise(item.exercise), role, cardioStyle, sets, reps, restSeconds};
      })
    };
  });
  const focus = safeMuscles(source.focus);
  const plan = {
    id: uid(),
    goal: safeText(source.goal, 180, "Shared workout plan") || "Shared workout plan",
    overallGoal: "",
    target,
    split,
    focus,
    cardioDifficulty,
    variation: Math.max(0, Math.min(planVariationNames.length - 1, Math.round(Number(source.variation) || 0))),
    variationName: safeText(source.variationName, 80),
    progressionGuidance: progressionGuidance(target, safeText(source.goal, 180), split, cardioDifficulty),
    includeCardio: Boolean(source.includeCardio) || days.some(day => day.items.some(item => item.exercise.pattern === "conditioning")),
    days,
    createdAt: new Date().toISOString()
  };
  if (deferLibrary) Object.defineProperty(plan, "pendingSharedExercises", {value: newExercises, writable: true, configurable: true});
  else data.library.push(...newExercises);
  return plan;
}

function stageSharedPlan(documentData) {
  sharedImportDraft = importSharedPlan(documentData, {deferLibrary:true});
  tab = "plans";
  openPlanId = sharedImportDraft.id;
  return sharedImportDraft;
}

function saveSharedPlanDraft() {
  if (!sharedImportDraft) return null;
  const plan = sharedImportDraft;
  const additions = plan.pendingSharedExercises || [];
  data.library.push(...additions.filter(exercise => !data.library.some(saved => saved.id === exercise.id)));
  delete plan.pendingSharedExercises;
  plan.createdAt = new Date().toISOString();
  data.plans.unshift(plan);
  sharedImportDraft = null;
  clearSharedPlanHash();
  return plan;
}

function bytesToBase64Url(bytes) {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x4000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x4000));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - base64.length % 4) % 4));
  return Uint8Array.from(binary, character => character.charCodeAt(0));
}

async function transformSharedPayload(bytes, Transform) {
  const reader = new Blob([bytes]).stream().pipeThrough(new Transform("gzip")).getReader();
  const chunks = [];
  let total = 0;
  while (true) {
    const {value, done} = await reader.read();
    if (done) break;
    total += value.length;
    if (total > 2 * 1024 * 1024) {
      await reader.cancel();
      throw new Error("Shared plan is too large.");
    }
    chunks.push(value);
  }
  const result = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { result.set(chunk, offset); offset += chunk.length; }
  return result;
}

async function encodeSharedPlanPayload(documentData) {
  const raw = new TextEncoder().encode(JSON.stringify(documentData));
  if (raw.length > 2 * 1024 * 1024) throw new Error("Shared plan is too large.");
  let encoding = "j";
  let payload = raw;
  if (typeof CompressionStream === "function") {
    try {
      const compressed = await transformSharedPayload(raw, CompressionStream);
      if (compressed.length < raw.length) { encoding = "g"; payload = compressed; }
    } catch { /* Use the uncompressed link when compression is unavailable. */ }
  }
  const token = `v1.${encoding}.${bytesToBase64Url(payload)}`;
  if (token.length > 50000) throw new Error("This plan is too large for a share link.");
  return token;
}

async function decodeSharedPlanPayload(token) {
  if (typeof token !== "string" || token.length > 50000) throw new Error("Invalid shared plan link.");
  const match = token.match(/^v1\.([jg])\.([A-Za-z0-9_-]+)$/);
  if (!match) throw new Error("Invalid shared plan link.");
  let bytes = base64UrlToBytes(match[2]);
  if (match[1] === "g") {
    if (typeof DecompressionStream !== "function") throw new Error("This browser cannot open this shared plan link.");
    bytes = await transformSharedPayload(bytes, DecompressionStream);
  }
  if (bytes.length > 2 * 1024 * 1024) throw new Error("Shared plan is too large.");
  return JSON.parse(new TextDecoder().decode(bytes));
}

async function sharedPlanUrl(plan) {
  const token = await encodeSharedPlanPayload(sharedPlanDocument(plan));
  const url = new URL("./", location.href);
  url.search = "";
  url.hash = `shared-plan=${token}`;
  return url.href;
}

function sharedPlanTokenFromUrl(value) {
  try {
    const target = new URL(value, location.href);
    const appRoot = new URL("./", location.href);
    if (target.origin !== location.origin || target.pathname !== appRoot.pathname) return null;
    return new URLSearchParams(target.hash.slice(1)).get("shared-plan");
  } catch {
    return null;
  }
}

async function openSharedPlanLink(value) {
  const token = sharedPlanTokenFromUrl(value);
  if (!token) return false;
  try {
    const draft = stageSharedPlan(await decodeSharedPlanPayload(token));
    openPlanId = draft.id;
    tab = "plans";
    applyTheme();
    render();
    toast("Review the plan and save a copy when you are ready.");
    return true;
  } catch {
    toast("That shared plan link could not be opened.");
    return false;
  }
}

function receiveAppLaunch(params) {
  const targetUrl = params?.targetURL?.href;
  if (!targetUrl) return;
  if (!appReady) queuedAppLaunchUrl = targetUrl;
  else void openSharedPlanLink(targetUrl);
}

function isIOSBrowser() {
  if (typeof navigator === "undefined") return false;
  return /iPhone|iPad|iPod/i.test(navigator.userAgent || "") ||
    (navigator.platform === "MacIntel" && Number(navigator.maxTouchPoints) > 1);
}

function isStandaloneAppContext() {
  const nativeStandalone = typeof navigator !== "undefined" && navigator.standalone === true;
  const displayModeStandalone = typeof window !== "undefined" && typeof window.matchMedia === "function" &&
    window.matchMedia("(display-mode: standalone)").matches;
  return Boolean(nativeStandalone || displayModeStandalone);
}

function showSharedPlanHandoff(url) {
  pendingSharedPlanHandoffUrl = url;
  const isIOS = isIOSBrowser();
  const message = isIOS
    ? "On iPhone, Safari cannot switch directly into an installed Home Screen web app. This button copies the plan link so you can open Rep Atlas from your Home Screen and paste it using Plans → Import shared plan."
    : "Try opening this plan in the installed Rep Atlas app. If the phone keeps it in the browser, the preview will still work here; app link opening may need to be enabled in your phone settings.";
  showModal("Open in Rep Atlas", `<p>${escapeHTML(message)}</p><div class="modal-actions"><button class="button soft" type="button" data-close>Continue in browser</button><button class="button primary" type="button" data-action="open-shared-plan-in-app">Open in app</button></div>`);
}

async function handoffSharedPlanToApp() {
  const url = pendingSharedPlanHandoffUrl;
  if (!url) return;
  if (isIOSBrowser()) {
    try {
      if (typeof navigator.clipboard?.writeText !== "function") throw new Error("Clipboard access is unavailable.");
      await navigator.clipboard.writeText(url);
      showModal("Open Rep Atlas from Home Screen", `<p>The plan link is copied. Open Rep Atlas from your Home Screen, choose <strong>Plans → Import shared plan</strong>, then paste the link to save it in the app.</p><button class="button primary full" type="button" data-close>Got it</button>`);
    } catch {
      showModal("Copy the plan link", `<p>Open Rep Atlas from your Home Screen, then use <strong>Plans → Import shared plan</strong>. Select the link below and copy it if automatic copying is unavailable.</p><div class="field"><label for="shared-plan-handoff-link">Shared plan link</label><input id="shared-plan-handoff-link" type="url" readonly value="${escapeHTML(url)}"></div><div class="modal-actions"><button class="button soft" type="button" data-action="select-shared-plan-handoff-link">Select link</button><button class="button primary" type="button" data-close>Done</button></div>`);
    }
    return;
  }

  const target = new URL(url, location.href);
  target.searchParams.set("rep-atlas-handoff", "1");
  closeModal();
  const link = document.createElement("a");
  link.href = target.href;
  link.target = "_blank";
  link.rel = "noopener";
  link.click();
  toast("If the installed app did not open, continue with the preview in this browser.");
}

function selectSharedPlanHandoffLink() {
  const input = document.querySelector("#shared-plan-handoff-link");
  if (!input) return;
  input.focus();
  input.select();
  toast("Copy the selected link, then paste it into Rep Atlas on your Home Screen.");
}

function openSharedPlanImport() {
  showModal("Import a shared plan", `<form id="shared-plan-link-form"><p class="subtle">Paste a Rep Atlas shared link to preview and save a copy.</p><div class="field"><label for="shared-plan-url">Shared plan link</label><input id="shared-plan-url" name="sharedPlanUrl" type="url" inputmode="url" autocomplete="url" placeholder="https://…/#shared-plan=…" required></div><p class="subtle">If Messages opened the link in Safari instead of your Home Screen app, copy the link, open Rep Atlas from your Home Screen, and paste it here. It will then save with the app's data on this phone.</p><div class="modal-actions"><button class="button soft" type="button" data-action="import-shared-plan-file">Choose plan file</button><button class="button primary" type="submit">Open plan link</button></div></form>`);
}

function clearSharedPlanHash() {
  if (!location.hash.includes("shared-plan=")) return;
  const url = new URL(location.href);
  url.hash = "";
  window.history.replaceState(null, "", url.href);
}

function planFileName(plan) {
  const slug = String(plan.goal || "workout-plan").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "workout-plan";
  return `rep-atlas-${slug}.json`;
}

function downloadPlanFile(plan) {
  const file = new Blob([JSON.stringify(sharedPlanDocument(plan), null, 2)], {type: "application/json"});
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = planFileName(plan);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

async function shareWorkoutPlan(plan) {
  let url;
  try {
    url = await sharedPlanUrl(plan);
  } catch {
    downloadPlanFile(plan);
    toast("This plan is too large for a link. Its share file was downloaded instead.");
    return;
  }
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({title: `Rep Atlas · ${plan.goal}`, text: `Open this plan in Rep Atlas to review, edit, and save a copy:`, url});
      return;
    } catch (error) {
      if (error?.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    toast("Plan link copied. Paste it into Messages to share.");
  } catch {
    const file = new File([JSON.stringify(sharedPlanDocument(plan), null, 2)], planFileName(plan), {type: "application/json"});
    if (typeof navigator.share === "function" && typeof navigator.canShare === "function" && navigator.canShare({files:[file]})) {
      try { await navigator.share({title:`Rep Atlas · ${plan.goal}`, text:"Import this workout plan into Rep Atlas.", files:[file]}); return; }
      catch (error) { if (error?.name === "AbortError") return; }
    }
    downloadPlanFile(plan);
    toast("Could not copy the plan link. A share file was downloaded instead.");
  }
}

function checkedOptions(options, selected, group) {
  return `<div class="check-grid">${options.map(option => `<label class="check-option"><input type="checkbox" name="${group}" value="${escapeHTML(option)}" ${selected.includes(option) ? "checked" : ""}>${escapeHTML(label(option))}</label>`).join("")}</div>`;
}

function openBuilder(draft = {}) {
  const today = dateKey(new Date());
  const startDate = draft.startDate || nextAvailableDate(today) || today;
  const rule = data.availabilityRule;
  const overallGoal=String(data.profile?.overallGoal||"").trim();
  const followsCalendar = draft.followsCalendar ?? Boolean(rule && (!rule.end || rule.end >= today));
  showModal("Build your plan", `<form id="plan-form">
    <div class="field"><label for="goal-text">Session focus <span class="subtle">(optional)</span></label><textarea id="goal-text" name="goal" placeholder="For example: add extra chest work, practice deadlifts, or focus on SkiErg intervals"></textarea><span class="subtle">${overallGoal?`Your profile goal is included automatically: “${escapeHTML(overallGoal)}”`:`Set an overall goal in Profile to apply it to new plans.`}</span></div>
    <div class="grid2"><div class="field"><label>Training goal</label><select name="target"><option value="auto">Use my profile goal / auto-detect</option><option>Build muscle</option><option>Get stronger</option><option>Improve endurance</option><option>General fitness</option></select></div>
    <div class="field"><label>Workout split</label><select name="split"><option>Full body</option><option>Upper / lower</option><option>Push / pull / legs</option><option>Cardio</option></select></div></div>
    <div class="field"><label for="plan-start-date">Start on or after</label><input id="plan-start-date" name="startDate" type="date" min="${today}" value="${startDate}" required>
      <label class="check-option"><input id="plan-follow-calendar" type="checkbox" name="followsCalendar" ${followsCalendar ? "checked" : ""}><span>Keep this plan synced with my calendar</span></label>
      <div id="schedule-preview" class="schedule-preview"></div>
    </div>
    <div class="field"><label>Plan style</label><select name="variation">${planVariationNames.map((name,i)=>`<option value="${i}">${escapeHTML(name)}</option>`).join("")}</select><span class="subtle">Choose a balance, compound, muscle-focus, or higher-variety approach. New plans also rotate exercise choices.</span></div>
    <div class="field"><label for="plan-cardio-difficulty">Cardio difficulty</label><select id="plan-cardio-difficulty" name="cardioDifficulty"><option value="auto">Auto-detect from goal wording</option><option value="easy">Easy / recovery</option><option value="moderate">Moderate</option><option value="hard">Hard</option><option value="very-hard">Very hard</option></select><span id="cardio-difficulty-hint" class="subtle"></span></div>
    <div class="field"><span class="field-label">Equipment you can use</span>${checkedOptions(gearOptions,["bodyweight","dumbbells"],"gear")}</div>
    <div class="field"><label class="check-option"><input type="checkbox" name="includeCardio" value="1"><span>Mix cardio into strength days</span></label><span class="subtle">Adds a cardio block alongside the weights so you can work on both.</span></div>
    <div class="modal-actions"><button class="button soft" type="button" data-close>Cancel</button><button class="button primary" type="submit">Preview plan</button></div>
  </form>`);
  const form = document.querySelector("#plan-form");
  if (draft.goal !== undefined) {
    for (const key of ["goal", "target", "split", "variation"]) form.elements[key].value = draft[key];
    for (const option of form.querySelectorAll('[name="gear"]')) option.checked = draft.gear.includes(option.value);
    form.elements.includeCardio.checked = draft.includeCardio;
    form.elements.cardioDifficulty.value = draft.cardioDifficulty || "auto";
  }
  cardioDifficultyHint(form);
  updateBuilderSchedule(form);
}

function builderDates(start, followsCalendar) {
  if (!validDateKey(start)) return [];
  if (followsCalendar) {
    const first = nextAvailableDate(start);
    return first ? availabilityForWeek(first) : [];
  }
  const selectedDates = availabilityForWeek(start);
  if (selectedDates.length) return selectedDates;

  // A new user may not have marked calendar availability yet. Give the plan
  // builder a useful weekly schedule instead of producing an empty plan.
  const defaultDays = new Set(defaultWeeklyDays(3));
  return Array.from({length: 7}, (_, index) => addDays(start, index))
    .filter(date => defaultDays.has(weekdayForDate(date)));
}

function updateBuilderSchedule(form) {
  const preview = form.querySelector("#schedule-preview");
  const follows = form.elements.followsCalendar.checked;
  const start = form.elements.startDate.value;
  const markedDates = availabilityForWeek(start);
  const usingDefault = !follows && !markedDates.length;
  const dates = builderDates(start, follows);
  const note = follows
    ? "Your sessions cycle in order on available dates."
    : usingDefault
      ? "No calendar days are marked yet, so this starts with a default Monday / Wednesday / Friday schedule. You can edit the days after previewing."
      : "These weekdays repeat each week.";
  preview.innerHTML=dates.length
    ? `<strong>${dates.length} session${dates.length===1?"":"s"} in the first week</strong><span>${dates.map(value=>escapeHTML(displayDate(value))).join(" · ")}</span><span>${note}</span>`
    : `<strong>No available days from this date</strong><span>Mark training days on the calendar, or turn off calendar syncing to use a weekly schedule.</span>`;
}

function convertWeight(value,from,to) {
  const amount=Number(value)||0;
  if(from===to)return amount;
  return from==="lb"&&to==="kg"?amount/2.2046226218:from==="kg"&&to==="lb"?amount*2.2046226218:amount;
}

function latestExerciseSession(exerciseId) {
  for(const workout of [...data.history].sort((a,b)=>new Date(b.date)-new Date(a.date))){
    const sets=(workout.sets||[]).filter(set=>set.exercise?.id===exerciseId);
    if(sets.length)return {workout,sets};
  }
  return null;
}

function lastExerciseSummary(exerciseId) {
  const session=latestExerciseSession(exerciseId);
  if(!session)return "Not logged yet";
  const set=session.sets.at(-1),date=new Date(session.workout.date).toLocaleDateString(undefined,{month:"short",day:"numeric"});
  const amount=`${set.amount} ${set.unit}`;
  const load=set.weight?` · ${set.weight} ${session.workout.weightUnit||data.weightUnit}`:"";
  return `Last logged ${amount}${load} · ${date}`;
}

function previewPlan(plan, draft) {
  const cardioNote = plan.includeCardio && plan.split !== "Cardio" ? " · cardio included on strength days" : "";
  const schedule = plan.calendarStart ? "Sessions follow your availability calendar in order." : `Repeats weekly on ${scheduleLabel(plan.days)}.`;
  const cardioLabel=plan.days.some(day=>day.items.some(item=>item.exercise.pattern==="conditioning"))?`<p class="subtle">Cardio intensity: <strong>${escapeHTML(cardioDifficultyName(plan.cardioDifficulty))}</strong></p>`:"";
  const styleLabel=plan.variationName?`<p class="subtle">Plan style: <strong>${escapeHTML(plan.variationName)}</strong></p>`:"";
  const globalGoalLabel=plan.overallGoal&&plan.overallGoal!==plan.goal?`<p class="subtle">Global goal: ${escapeHTML(plan.overallGoal)}</p>`:"";
  const progression=plan.progressionGuidance?`<div class="card"><span class="eyebrow">How to progress</span><p class="subtle" style="margin:6px 0 0">${escapeHTML(plan.progressionGuidance)}</p></div>`:"";
  showModal("Plan preview", `<p class="subtle">${escapeHTML(plan.goal)} · ${escapeHTML(plan.target)} · ${escapeHTML(plan.split)}${cardioNote}</p><p class="subtle">${escapeHTML(schedule)}</p>${globalGoalLabel}${styleLabel}${cardioLabel}${progression}${plan.days.map(day => `<div class="card"><div class="row"><strong>${escapeHTML(day.name)}</strong><span class="badge">${escapeHTML(day.scheduledDate ? displayDate(day.scheduledDate) : day.weekday)}</span></div>${day.items.map(item=>`<div class="exercise-row"><div><div class="exercise-title">${escapeHTML(item.exercise.name)}</div><div class="exercise-meta">${escapeHTML(planItemSummary(item))}</div>${item.exercise.pattern==="conditioning"?cardioPrescriptionMarkup(item.exercise,item.reps,true,plan.cardioDifficulty):""}</div></div>`).join("")}</div>`).join("")}<div class="modal-actions"><button class="button soft" data-action="edit-preview">Back</button><button class="button primary" data-action="save-preview">Save plan</button></div>`, {plan});
  modal._builderDraft = draft;
}

function renderPlanDetail(plan) {
  const sharedPreview = sharedImportDraft?.id === plan.id;
  const cardioNote = plan.includeCardio && plan.split !== "Cardio" ? " · cardio mixed into strength sessions" : "";
  const follows = Boolean(plan.calendarStart);
  const dates = follows ? nextCalendarSessions(plan) : plan.days.map(nextScheduleDate);
  const nextDate = dates.filter(Boolean).sort()[0];
  const schedule = follows ? (nextDate ? `Next session ${displayDate(nextDate)}` : "Add available dates to schedule more sessions.") : scheduleLabel(plan.days);
  const sessions = plan.days.length === 1 ? "1 session" : `${plan.days.length} sessions`;
  const hasCardio=plan.days.some(day=>day.items.some(item=>item.exercise.pattern==="conditioning"));
  const styleNote=plan.variationName?` · ${plan.variationName}`:"";
  const globalGoalNote=plan.overallGoal&&plan.overallGoal!==plan.goal?`<p class="subtle">Global goal: ${escapeHTML(plan.overallGoal)}</p>`:"";
  app.innerHTML = `<button class="text-button" data-action="back-plans">‹ All plans</button>${heading(plan.goal, `${plan.target} · ${plan.split} · ${sessions}${follows ? " in rotation" : " per week"}${cardioNote}${styleNote}`)}
    ${globalGoalNote}
    ${sharedPreview ? `<section class="card plan-share-card shared-plan-preview-note"><div><strong>Shared plan preview</strong><p class="subtle">Review the sessions below, adjust exercises, sets, reps, schedule, or cardio effort, then save your own copy. Your changes stay here until you save.</p></div><span class="badge">Preview</span></section>` : `<section class="card plan-share-card"><div><strong>Share this plan</strong><p class="subtle">Send a link that opens this plan in Rep Atlas. Your profile, logs, other plans, and availability calendar are not included.</p></div><button type="button" class="button soft" data-action="share-plan" data-plan-id="${escapeHTML(plan.id)}">Share plan</button></section>`}
    ${plan.progressionGuidance?`<div class="card"><span class="eyebrow">How to progress</span><p class="subtle" style="margin:6px 0 0">${escapeHTML(plan.progressionGuidance)}</p></div>`:""}
    <div class="card"><div class="row"><div><span class="eyebrow">${follows ? "Follows your calendar" : "Repeats every week"}</span><p class="subtle" style="margin:6px 0 0">${escapeHTML(schedule)}</p></div><button class="button small soft" data-action="edit-schedule">Edit days</button></div></div>
    ${hasCardio?`<div class="card cardio-intensity-setting"><div><span class="eyebrow">Cardio effort</span><p class="subtle" style="margin:5px 0 0">Adjusts interval pace, work time, recovery, and machine settings for cardio sessions in this plan.</p></div><select aria-label="Cardio difficulty" data-plan-cardio-difficulty="${escapeHTML(plan.id)}">${["easy","moderate","hard","very-hard"].map(value=>`<option value="${value}" ${plan.cardioDifficulty===value?"selected":""}>${escapeHTML(cardioDifficultyName(value))}</option>`).join("")}</select></div>`:""}
    <div class="card"><span class="eyebrow">Recovery option</span><h2 class="section-title" style="margin:6px 0">Missed a workout?</h2><p class="subtle">Choose the session you missed and how many sessions you can still fit in. The new schedule skips that session and keeps your original plan.</p><button class="button soft" data-action="missed">Adjust this week</button></div>
    ${plan.days.map((day, index)=>`<section class="card"><div class="row"><div><span class="badge">${escapeHTML(dates[index] ? displayDate(dates[index]) : follows ? "Unscheduled" : day.weekday || "Unscheduled")}</span><p class="eyebrow" style="margin:8px 0 0">${escapeHTML(day.name)}</p><p class="subtle">${day.items.length} exercises</p></div>${sharedPreview ? `<span class="subtle">Save this copy to log sessions</span>` : `<button class="button small primary" data-log-day="${escapeHTML(day.id)}" data-plan-id="${escapeHTML(plan.id)}" data-scheduled-for="${escapeHTML(dates[index]||"")}">Log session</button>`}</div>
      ${muscleMap(day.items.map(item=>item.exercise),day)}
       ${day.items.map(item=>`<div class="day-exercise"><div class="row"><div class="day-exercise-copy"><button type="button" class="exercise-title-button" data-view-exercise="${escapeHTML(item.exercise.id)}" aria-label="View ${escapeHTML(item.exercise.name)} profile">${escapeHTML(item.exercise.name)}</button><div class="exercise-meta">${escapeHTML(planItemSummary(item))}</div><div class="subtle day-exercise-last">${escapeHTML(lastExerciseSummary(item.exercise.id))}</div></div><button class="text-button" data-swap="${escapeHTML(item.id)}" data-day="${escapeHTML(day.id)}">Swap</button></div>${item.exercise.pattern==="conditioning"?cardioPrescriptionMarkup(item.exercise,item.reps,true,plan.cardioDifficulty):""}<div class="row plan-set-controls" style="justify-content:flex-start;margin-top:8px"><span class="subtle">Sets</span>${stepper(item.sets,`sets:${day.id}:${item.id}`)}<span class="subtle">${item.exercise.pattern === "conditioning" ? "Minutes" : /plank|hold|wall sit/i.test(item.exercise.name) ? "Seconds" : "Reps"}</span>${stepper(item.reps,`reps:${day.id}:${item.id}`)}</div></div>`).join("")}
      <button class="text-button" data-add-exercise="${escapeHTML(day.id)}">＋ Add exercise</button></section>`).join("")}
    ${sharedPreview ? `<button class="button primary full" data-action="save-shared-plan-draft">Save this copy</button>` : `<button class="button danger full" data-action="delete-plan">Delete this plan</button>`}`;
}

function stepper(value, key) { return `<span class="stepper"><button type="button" data-adjust="${escapeHTML(key)}" data-delta="-1" aria-label="Decrease">−</button><output>${value}</output><button type="button" data-adjust="${escapeHTML(key)}" data-delta="1" aria-label="Increase">+</button></span>`; }

let muscleMapInstance = 0;

function muscleMap(exercises = [], workout = null) {
  const records = Array.isArray(exercises) ? exercises : [];
  const items = records.length && typeof records[0] === "string" ? [{muscles:records}] : records;
  const roles = new Map();
  const sidesFrom = value => {
    if (value && typeof value === "object" && !Array.isArray(value)) value = value.side || value.laterality;
    if (Array.isArray(value)) {
      const selected = value.flatMap(item => sidesFrom(item));
      return [...new Set(selected.length ? selected : ["left","right"])];
    }
    if (typeof value !== "string" || !value.trim() || /^(both|bilateral|all)$/i.test(value)) return ["left","right"];
    const text = value.toLowerCase();
    const selected = [];
    if (text.includes("left")) selected.push("left");
    if (text.includes("right")) selected.push("right");
    return selected.length ? selected : ["left","right"];
  };
  const add = (muscle,role,sides) => {
    if (!muscle) return;
    if (!roles.has(muscle)) roles.set(muscle,new Map());
    const bySide = roles.get(muscle);
    for (const side of sides) {
      const current = bySide.get(side);
      if (role === "primary" || !current) bySide.set(side,role);
    }
  };
  const addExercise = exercise => {
    if (typeof exercise === "string") { add(exercise,"primary",["left","right"]); return; }
    if (!exercise || typeof exercise !== "object") return;
    for (const muscle of exercisePrimaryMuscles(exercise)) {
      const side = exercise.muscleSides?.[muscle] ?? exercise.muscleLaterality?.[muscle] ?? exercise.sides?.[muscle] ?? exercise.laterality ?? exercise.side;
      add(muscle,"primary",sidesFrom(side));
    }
    for (const muscle of exerciseSecondaryMuscles(exercise)) {
      const side = exercise.muscleSides?.[muscle] ?? exercise.muscleLaterality?.[muscle] ?? exercise.sides?.[muscle] ?? exercise.laterality ?? exercise.side;
      add(muscle,"secondary",sidesFrom(side));
    }
  };
  items.forEach(addExercise);
  const workoutSides = workout?.muscleSides || workout?.muscleLaterality || {};
  for (const muscle of workout?.primaryMuscles || []) add(muscle,"primary",sidesFrom(workoutSides[muscle] ?? workout?.laterality ?? workout?.side));
  for (const muscle of workout?.secondaryMuscles || []) add(muscle,"secondary",sidesFrom(workoutSides[muscle] ?? workout?.laterality ?? workout?.side));

  const primary = [...roles].filter(([,bySide]) => bySide.get("left") === "primary" || bySide.get("right") === "primary").map(([muscle])=>label(muscle)).sort();
  const secondary = [...roles].filter(([,bySide]) => bySide.get("left") === "secondary" || bySide.get("right") === "secondary").map(([muscle])=>label(muscle)).sort();
  const description = primary.length || secondary.length
    ? "Primary muscles: " + (primary.join(", ") || "none") + ". Secondary muscles: " + (secondary.join(", ") || "none") + "."
    : "No muscles selected. Both figures are inactive.";
  const mapId = "muscle-map-" + (++muscleMapInstance);
  const assets = new Set(muscles);
  const layers = [...roles].flatMap(([muscle,bySide]) => [...bySide].map(([side,role])=>({muscle,side,role})))
    .filter(item=>assets.has(item.muscle))
    .sort((a,b)=>(a.role === "primary" ? 1 : 0) - (b.role === "primary" ? 1 : 0));
  const defs = layers.map(item=>{
    const slug = item.muscle.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase();
    const maskId = mapId + "-" + slug + "-" + item.side;
    const maskSrc = "./muscle-mask-" + slug + "-" + item.side + ".png";
    return '<mask id="' + maskId + '" x="0" y="0" width="1280" height="1280" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" style="mask-type:alpha"><image href="' + maskSrc + '" x="0" y="0" width="1280" height="1280" preserveAspectRatio="none"/></mask>';
  }).join("");
  const regions = layers.map(item=>{
    const slug = item.muscle.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase();
    const maskId = mapId + "-" + slug + "-" + item.side;
    return '<rect class="muscle-region" data-muscle-id="' + item.muscle + '" data-side="' + item.side + '" data-role="' + item.role + '" x="0" y="0" width="1280" height="1280" mask="url(#' + maskId + ')"/>';
  }).join("");
  const alt = "Muscle map. " + description;
  return '<div class="muscle-map"><svg class="anatomy-figure" viewBox="0 0 1280 1280" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' + escapeHTML(alt) + '"><title>Front and back muscle map</title><desc>' + escapeHTML(description) + '</desc><defs>' + defs + '</defs><image class="anatomy-raster" href="./muscle-map-neutral.png" x="0" y="0" width="1280" height="1280" preserveAspectRatio="none" aria-hidden="true"/><g class="muscle-regions">' + regions + '</g></svg></div>';
}

function exercisePrimaryMuscles(exercise) {
  if (Array.isArray(exercise?.primaryMuscles)) return exercise.primaryMuscles;
  if (Array.isArray(exercise?.secondaryMuscles)) return (exercise.muscles || []).filter(muscle => !exercise.secondaryMuscles.includes(muscle));
  return exercise?.muscles || [];
}

function exerciseSecondaryMuscles(exercise) {
  return Array.isArray(exercise?.secondaryMuscles) ? exercise.secondaryMuscles : [];
}

function exerciseTargetMuscles(exercise) {
  return [...new Set([...exercisePrimaryMuscles(exercise), ...exerciseSecondaryMuscles(exercise)])];
}

function exerciseSummary(exercise) {
  return `${label(exercise.gear)} · ${label(exercise.pattern)} · ${exerciseTargetMuscles(exercise).map(label).join(", ")}`;
}

function exerciseSearchRow(exercise) {
  return `<button type="button" class="exercise-row exercise-row-button" data-view-exercise="${escapeHTML(exercise.id)}" aria-label="View ${escapeHTML(exercise.name)} profile"><span class="exercise-row-copy"><span class="exercise-title">${escapeHTML(exercise.name)}</span><span class="exercise-meta">${escapeHTML(exerciseSummary(exercise))}</span></span><span class="exercise-row-cue">Details</span></button>`;
}

function closestSearchMessage(query,found) {
  return searchIsApproximate(query,found) ? `Showing closest matches for “${query}”` : "";
}

function renderLibrary() {
  const found=searchExercises(librarySearch);
  const visible=found.slice(0,80);
  const resultHint=closestSearchMessage(librarySearch,found) || (found.length>visible.length?`Showing the first ${visible.length} of ${found.length} matches. Add another word to narrow your search.`:"");
  app.innerHTML = `${heading("Exercise library", `${data.library.length} exercises. Search names, equipment, movements, or muscles. Misspellings and missing hyphens are okay.`)}
    <input class="searchbox" id="library-search" type="search" placeholder="Search exercises" value="${escapeHTML(librarySearch)}">
    <div class="row" style="margin:12px 0"><span class="subtle" id="library-result-count">${found.length} results</span><button class="button small primary" data-action="new-exercise">＋ Add exercise</button></div>
    <p class="search-hint" id="library-search-hint">${escapeHTML(resultHint)}</p>
    <section class="card" id="exercise-results">${found.length ? visible.map(exerciseSearchRow).join("") : `<div class="empty">No close matches. Try fewer words or a muscle or equipment name.</div>`}</section>`;
}

function drawLibraryResults() {
  const found=searchExercises(librarySearch);
  const target=document.querySelector("#exercise-results");
  const count=document.querySelector("#library-result-count");
  const hint=document.querySelector("#library-search-hint");
  const visible=found.slice(0,80);
  if(count)count.textContent=`${found.length} ${found.length===1?"result":"results"}`;
  if(hint)hint.textContent=closestSearchMessage(librarySearch,found)||(found.length>visible.length?`Showing the first ${visible.length} of ${found.length} matches. Add another word to narrow your search.`:"");
  if(target)target.innerHTML=found.length?visible.map(exerciseSearchRow).join(""):`<div class="empty">No close matches. Try fewer words or a muscle or equipment name.</div>`;
}

function openExerciseProfile(exercise,context=null) {
  if(!exercise)return;
  const selected=data.library.find(item=>item.id===exercise.id)||exercise;
  const details=withExerciseDetails(selected);
  const picker=Boolean(context?.source==="picker");
  const sharedPreviewExercise=sharedImportDraft?.days.some(day=>day.items.some(item=>item.exercise.id===selected.id));
  const actions=picker
    ? `<button class="button soft" type="button" data-back-exercise-picker>Back to results</button><button class="button primary" type="button" data-use-exercise="${escapeHTML(selected.id)}">${context.swapId?"Replace exercise":"Add to workout"}</button>`
    : sharedPreviewExercise
      ? `<button class="button primary" type="button" data-close>Back to plan preview</button>`
      : `<button class="button soft" type="button" data-close>Close</button><button class="button primary" type="button" data-edit-exercise="${escapeHTML(selected.id)}">Edit exercise</button>`;
  showModal(selected.name, `<div class="exercise-profile">
    <p class="exercise-description">${escapeHTML(details.description)}</p>
    <section class="exercise-profile-card"><span class="eyebrow">Quick info</span><p class="exercise-meta">${escapeHTML(exerciseSummary(selected))}</p></section>
    <section class="exercise-profile-card"><strong>Specific equipment</strong><p>${escapeHTML(details.specificEquipment)}</p></section>
    <section><h3 class="section-title">How to do it</h3><ol class="exercise-instructions">${details.instructions.map(step=>`<li>${escapeHTML(step)}</li>`).join("")}</ol><p class="exercise-safety">Start with a light load or easy pace while learning the movement. Keep each rep controlled and stop if you feel sharp pain or dizziness.</p></section>
    ${details.cardioPlan?cardioPrescriptionMarkup(selected,cardioDurationFor(selected,cardioDifficultyForExercise(selected)),false,cardioDifficultyForExercise(selected)):""}
    <section><h3 class="section-title">Muscles worked</h3>${muscleMap([selected])}</section>
    <div class="modal-actions">${actions}</div>
  </div>`);
  modal._exerciseContext=context;
}

function openExerciseEditor(exercise = {id:"",name:"",pattern:"push",gear:"bodyweight",muscles:[]},context=null) {
  const existing=exercise.id?withExerciseDetails(exercise):{...exercise,description:"",specificEquipment:"",instructions:[]};
  const primaryMuscles=exercisePrimaryMuscles(exercise);
  const secondaryMuscles=exerciseSecondaryMuscles(exercise);
  showModal(exercise.id ? "Edit exercise" : "New exercise", `<form id="exercise-form" data-id="${escapeHTML(exercise.id)}"><div class="field"><label>Exercise name</label><input name="name" required value="${escapeHTML(exercise.name)}" placeholder="e.g. Goblet squat"></div>
    <div class="grid2"><div class="field"><label>Movement</label><select name="pattern">${Object.keys(patternNames).map(key=>`<option value="${key}" ${exercise.pattern===key?"selected":""}>${label(key)}</option>`).join("")}</select></div><div class="field"><label>Equipment category</label><select name="gear">${gearOptions.map(key=>`<option value="${key}" ${exercise.gear===key?"selected":""}>${label(key)}</option>`).join("")}</select></div></div>
    <div class="field"><span class="field-label">Primary muscles</span>${checkedOptions(muscles,primaryMuscles,"primaryMuscles")}</div>
    <div class="field"><span class="field-label">Secondary muscles</span>${checkedOptions(muscles,secondaryMuscles,"secondaryMuscles")}</div>
    <p class="subtle">Primary muscles use coral; secondary muscles use dusty rose. A primary assignment takes priority if the same muscle is secondary in another exercise.</p>
    <div class="field"><label>Description</label><textarea name="description" rows="3" placeholder="What this exercise trains and how it moves">${escapeHTML(existing.description)}</textarea></div>
    <div class="field"><label>Specific equipment needed</label><textarea name="specificEquipment" rows="2" placeholder="Name the exact machine, attachment, or equipment">${escapeHTML(existing.specificEquipment)}</textarea></div>
    <div class="field"><label>How to do it</label><textarea name="instructions" rows="6" placeholder="One step per line">${escapeHTML(existing.instructions.join("\n"))}</textarea></div>
    <div class="modal-actions"><button class="button soft" type="button" data-close>Cancel</button><button class="button primary">Save exercise</button></div></form>`);
  modal._exerciseContext=context;
}

function renderHistory() {
  const history = [...data.history].sort((a,b)=>new Date(b.date)-new Date(a.date));
  app.innerHTML = `${heading("Workout log", "Keep the sessions you complete in one place.")}<button class="button primary" data-action="new-workout">＋ Log a workout</button><h2 class="section-title">Recent sessions</h2>${history.length ? history.map(workout=>historyCard(workout,true)).join("") : `<div class="card empty"><b>No workouts yet</b>Log your first session from a plan or here.</div>`}`;
}

function workoutDateKey(workout) {
  const date=new Date(workout?.date||"");
  return Number.isNaN(date.getTime())?null:dateKey(date);
}

function removeWorkoutRecord(workoutId) {
  const originalLength=data.history.length;
  data.history=data.history.filter(workout=>workout.id!==workoutId);
  return data.history.length<originalLength;
}

function historyCard(workout,includeMap=false) {
  const sets=Array.isArray(workout.sets)?workout.sets:[];
  const date=workoutDateKey(workout);
  const cardioMinutes=sets.filter(set=>set.unit==="min").reduce((sum,set)=>sum+(Number(set.amount)||0),0);
  return `<section class="card history-card"><div class="row"><div><strong>${escapeHTML(workout.name||"Workout")}</strong><div class="subtle">${date?escapeHTML(parseDateKey(date).toLocaleDateString()):"Date unknown"} · ${sets.length} sets${workout.planId?" · saved plan":""}${cardioMinutes?` · ${cardioMinutes} cardio min`:""}</div></div><div class="history-actions"><span class="badge">${escapeHTML(workout.weightUnit||data.weightUnit)}</span><button type="button" class="text-button delete-workout-button" data-delete-workout="${escapeHTML(workout.id||"")}" aria-label="Delete ${escapeHTML(workout.name||"Workout")}">Delete</button></div></div>${includeMap&&sets.length?muscleMap(sets.map(set=>set.exercise).filter(Boolean),workout):""}${sets.map(set=>{
    const exercise=set.exercise||{};
    const amount=`${Number(set.amount)||0} ${escapeHTML(set.unit||"reps")}`;
    const weight=set.weight?` · ${set.weight} ${escapeHTML(workout.weightUnit||data.weightUnit)}`:"";
    const cardio=set.cardioLog?`<span class="subtle history-cardio-meta">${[set.cardioLog.distance?`${set.cardioLog.distance} ${set.cardioLog.distanceUnit||"mi"}`:"",set.cardioLog.setting,set.cardioLog.rpe?`RPE ${set.cardioLog.rpe}`:""].filter(Boolean).map(escapeHTML).join(" · ")}</span>`:"";
    return `<button type="button" class="history-exercise-button" data-view-exercise="${escapeHTML(exercise.id||"")}" aria-label="View ${escapeHTML(exercise.name||"exercise")} profile"><span><strong>${escapeHTML(exercise.name||"Exercise")}</strong><span class="exercise-meta">${amount}${weight}</span>${cardio}</span><span class="exercise-row-cue">Details</span></button>`;
  }).join("")}</section>`;
}

function planStartDate(plan,today) {
  if(plan.createdAt){const created=String(plan.createdAt).slice(0,10);if(validDateKey(created))return created;}
  const dayNames=new Set(plan.days.map(day=>day.name));
  const legacyDates=data.history.filter(workout=>!workout.planId&&dayNames.has(workout.name)).map(workoutDateKey).filter(Boolean).sort();
  return legacyDates[0]||today;
}

function plannedOccurrences(start,end) {
  const occurrences=[];
  for(const plan of data.plans){
    if(!plan.days?.length)continue;
    const activeFrom=planStartDate(plan,end);
    const first=[start,activeFrom,plan.calendarStart||start].sort().at(-1);
    for(let date=first;date<=end;date=addDays(date,1)){
      let day=null;
      if(plan.calendarStart){
        if(date<plan.calendarStart||!isAvailable(date))continue;
        const offset=availableDateCount(plan.calendarStart,date);
        day=plan.days[((plan.calendarOffset||0)+offset)%plan.days.length];
      } else {
        day=plan.days.find(item=>item.weekday===weekdayForDate(date));
      }
      if(day)occurrences.push({date,plan,day});
    }
  }
  return occurrences;
}

function occurrenceHistoryMatch(occurrence,claimed) {
  const ids=new Set(occurrence.day.items.map(item=>item.exercise.id));
  const candidates=data.history.filter(workout=>{
    if(claimed.has(workout))return false;
    const date=workout.scheduledFor||workoutDateKey(workout);
    if(date!==occurrence.date)return false;
    if(workout.planId)return workout.planId===occurrence.plan.id&&workout.planDayId===occurrence.day.id;
    return (workout.sets||[]).some(set=>ids.has(set.exercise?.id));
  });
  return candidates[0]||null;
}

function progressMetrics() {
  const today=dateKey(new Date()),start=addDays(today,-29),workouts=data.history.filter(workout=>workoutDateKey(workout)>=start&&workoutDateKey(workout)<=today);
  const occurrences=plannedOccurrences(start,today);
  const claimed=new Set();
  let completed=0,planned=0;
  for(const occurrence of occurrences){
    const match=occurrenceHistoryMatch(occurrence,claimed);
    if(occurrence.date===today&&!match)continue;
    planned++;
    if(match){completed++;claimed.add(match);}
  }
  const cardioMinutes=workouts.reduce((sum,workout)=>sum+(workout.sets||[]).filter(set=>set.unit==="min").reduce((total,set)=>total+(Number(set.amount)||0),0),0);
  const volume=workouts.reduce((sum,workout)=>sum+(workout.sets||[]).filter(set=>set.unit==="reps"&&set.weight>0).reduce((total,set)=>total+(Number(set.amount)||0)*convertWeight(set.weight,workout.weightUnit||data.weightUnit,data.weightUnit),0),0);
  return {workouts,cardioMinutes,volume,planned,completed,missed:Math.max(0,planned-completed)};
}

function weightedExercises() {
  const byId=new Map();
  for(const workout of data.history)for(const set of workout.sets||[]){
    if(set.unit!=="reps"||!(Number(set.weight)>0)||!set.exercise?.id)continue;
    byId.set(set.exercise.id,data.library.find(item=>item.id===set.exercise.id)||set.exercise);
  }
  return [...byId.values()].sort((a,b)=>a.name.localeCompare(b.name));
}

function weightChart(exercise) {
  const points=[];
  for(const workout of data.history)for(const set of workout.sets||[]){
    if(set.exercise?.id!==exercise.id||set.unit!=="reps"||!(Number(set.weight)>0))continue;
    const date=workoutDateKey(workout);if(!date)continue;
    points.push({date,weight:convertWeight(set.weight,workout.weightUnit||data.weightUnit,data.weightUnit)});
  }
  const byDate=new Map();
  for(const point of points){byDate.set(point.date,Math.max(byDate.get(point.date)||0,point.weight));}
  const series=[...byDate].map(([date,weight])=>({date,weight})).sort((a,b)=>a.date.localeCompare(b.date));
  if(!series.length)return `<div class="card empty chart-empty"><b>No weight history for ${escapeHTML(exercise.name)}</b>Log a completed set with a weight from a saved plan or the workout log to start this graph.</div>`;
  const width=640,height=245,pad={left:48,right:18,top:22,bottom:43},plotW=width-pad.left-pad.right,plotH=height-pad.top-pad.bottom;
  const max=Math.max(...series.map(point=>point.weight)),top=Math.max(1,Math.ceil(max/5)*5);
  const first=dayNumber(series[0].date),last=dayNumber(series.at(-1).date),span=Math.max(1,last-first);
  const coords=series.map(point=>({x:pad.left+(dayNumber(point.date)-first)/span*plotW,y:pad.top+(1-point.weight/top)*plotH,...point}));
  const path=coords.map((point,index)=>`${index?"L":"M"}${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
  const yTicks=[0,.5,1].map(ratio=>{const y=pad.top+(1-ratio)*plotH,value=top*ratio;return `<line class="chart-gridline" x1="${pad.left}" y1="${y}" x2="${width-pad.right}" y2="${y}"/><text class="chart-axis-label" x="${pad.left-8}" y="${y+4}" text-anchor="end">${value.toFixed(value%1?1:0)}</text>`;}).join("");
  const labelIndexes=[...new Set([0,Math.floor((coords.length-1)/2),coords.length-1])];
  const xLabels=labelIndexes.map(index=>{const point=coords[index];const text=parseDateKey(point.date).toLocaleDateString(undefined,{month:"short",day:"numeric"});return `<text class="chart-axis-label" x="${point.x}" y="${height-12}" text-anchor="middle">${escapeHTML(text)}</text>`;}).join("");
  const dots=coords.map(point=>`<circle class="chart-dot" cx="${point.x}" cy="${point.y}" r="5"><title>${escapeHTML(displayDate(point.date))}: ${point.weight.toFixed(1)} ${escapeHTML(data.weightUnit)}</title></circle>`).join("");
  return `<svg class="weight-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Heaviest completed set for ${escapeHTML(exercise.name)} over time, in ${escapeHTML(data.weightUnit)}">${yTicks}<path class="chart-line" d="${path}"/>${dots}${xLabels}</svg><p class="subtle chart-note">Highest completed set weight per workout · ${escapeHTML(data.weightUnit)}. Weights are converted to your current unit.</p>`;
}

function progressHistoryItem(workout) {
  const date=workoutDateKey(workout),sets=workout.sets||[];
  return `<section class="card progress-history-card"><div class="row"><div><strong>${escapeHTML(workout.name||"Workout")}</strong><div class="subtle">${date?escapeHTML(parseDateKey(date).toLocaleDateString()):"Date unknown"} · ${sets.length} logged sets${workout.planId?" · saved plan":""}</div></div><div class="history-actions"><span class="badge">${escapeHTML(workout.weightUnit||data.weightUnit)}</span><button type="button" class="text-button delete-workout-button" data-delete-workout="${escapeHTML(workout.id||"")}" aria-label="Delete ${escapeHTML(workout.name||"Workout")}">Delete</button></div></div><div class="progress-history-list">${sets.map(set=>`<button type="button" class="history-exercise-button" data-view-exercise="${escapeHTML(set.exercise?.id||"")}" aria-label="View ${escapeHTML(set.exercise?.name||"exercise")} profile"><span><strong>${escapeHTML(set.exercise?.name||"Exercise")}</strong><span class="exercise-meta">${Number(set.amount)||0} ${escapeHTML(set.unit||"reps")}${set.weight?` · ${set.weight} ${escapeHTML(workout.weightUnit||data.weightUnit)}`:""}${set.cardioLog?.setting?` · ${escapeHTML(set.cardioLog.setting)}`:""}${set.cardioLog?.rpe?` · RPE ${escapeHTML(set.cardioLog.rpe)}`:""}</span></span><span class="exercise-row-cue">Details</span></button>`).join("")}</div></section>`;
}

function renderProgress() {
  const metrics=progressMetrics(),exercises=weightedExercises();
  if(!exercises.some(exercise=>exercise.id===progressExerciseId))progressExerciseId=exercises[0]?.id||"";
  const selected=exercises.find(exercise=>exercise.id===progressExerciseId);
  const adherence=metrics.planned?Math.round(metrics.completed/metrics.planned*100):null;
  const missedRate=metrics.planned?Math.round(metrics.missed/metrics.planned*100):null;
  const history=[...data.history].sort((a,b)=>new Date(b.date)-new Date(a.date));
  app.innerHTML=`${heading("Progress", "See your training consistency, cardio work, and strength trends over the last 30 days.")}
    <section class="metric-grid" aria-label="Training metrics for the last 30 days">
      <article class="card metric-card"><span class="eyebrow">Sessions logged</span><strong>${metrics.workouts.length}</strong><span class="subtle">Last 30 days</span></article>
      <article class="card metric-card"><span class="eyebrow">Sessions done</span><strong>${adherence===null?"—":`${adherence}%`}</strong><span class="subtle">${missedRate===null?"Save a plan to track missed sessions":`${missedRate}% missed · ${metrics.completed} done of ${metrics.planned} scheduled`}</span></article>
      <article class="card metric-card"><span class="eyebrow">Cardio time</span><strong>${metrics.cardioMinutes} min</strong><span class="subtle">Logged cardio sessions</span></article>
      <article class="card metric-card"><span class="eyebrow">Weighted volume</span><strong>${Math.round(metrics.volume).toLocaleString()} ${escapeHTML(data.weightUnit)}</strong><span class="subtle">Load × reps · logged sets</span></article>
    </section>
    <section class="card progress-chart-card"><div class="row"><div><h2 class="section-title">Weight over time</h2><p class="subtle">Track the heaviest completed set for one exercise at a time.</p></div>${exercises.length?`<label class="chart-select-label">Exercise<select id="progress-exercise">${exercises.map(exercise=>`<option value="${escapeHTML(exercise.id)}" ${exercise.id===progressExerciseId?"selected":""}>${escapeHTML(exercise.name)}</option>`).join("")}</select></label>`:""}</div>${selected?weightChart(selected):`<div class="card empty chart-empty"><b>No weighted sets logged yet</b>Log weights on completed sets from your saved plans to build an exercise graph.</div>`}</section>
    <div class="row progress-history-heading"><h2 class="section-title">Workout history</h2><span class="subtle">${history.length} total</span></div>
    ${history.length?history.map(progressHistoryItem).join(""):`<div class="card empty"><b>No past workouts yet</b>Complete a session and it will appear here with its progress data.</div>`}`;
}

function openWorkoutEditor(day = null, plan = null, scheduledFor = null) {
  workoutContext=day&&plan?{planId:plan.id,planDayId:day.id,scheduledFor:scheduledFor||null}:null;
  workoutWeightUnit=data.weightUnit;
  workoutExerciseSearch="";
  logSelectedExerciseId=day?.items[0]?.exercise.id||"";
  logDraft = day ? day.items.flatMap(item=>{
    const unit=item.exercise.pattern === "conditioning" ? "min" : /plank|hold|wall sit/i.test(item.exercise.name) ? "sec" : "reps";
    const previous=unit==="reps"?latestExerciseSession(item.exercise.id):null;
    const priorSets=previous?.sets.filter(set=>set.unit==="reps")||[];
    return Array.from({length:item.sets},(_,index)=>{
      const prior=priorSets[index]||priorSets.at(-1);
      const suggestedWeight=prior?.weight?convertWeight(prior.weight,previous.workout.weightUnit||data.weightUnit,data.weightUnit):0;
      return {exercise:item.exercise,amount:item.reps,weight:suggestedWeight,unit,done:false,fromPrevious:Boolean(suggestedWeight),cardioLog:unit==="min"?{distance:"",distanceUnit:"mi",setting:"",rpe:""}:null};
    });
  }) : [];
  renderWorkoutEditor(day?.name || "Workout");
}

function workoutLogSet(exercise) {
  const unit=exercise.pattern==="conditioning"?"min":/plank|hold|wall sit/i.test(exercise.name)?"sec":"reps";
  return {exercise,amount:unit==="min"?cardioDurationFor(exercise):unit==="sec"?30:10,weight:0,unit,done:false,cardioLog:unit==="min"?{distance:"",distanceUnit:"mi",setting:"",rpe:""}:null};
}

function appendWorkoutSet(exerciseId=logSelectedExerciseId) {
  const exercise=data.library.find(item=>item.id===exerciseId);
  if(!exercise)return false;
  logSelectedExerciseId=exercise.id;
  logDraft.push(workoutLogSet(exercise));
  return true;
}

function createWorkoutRecord(name,sets,weightUnit,context=null,date=new Date().toISOString()) {
  const workout={id:uid(),name:String(name||"").trim()||"Workout",date,sets,weightUnit};
  if(context){workout.planId=context.planId;workout.planDayId=context.planDayId;if(context.scheduledFor)workout.scheduledFor=context.scheduledFor;}
  return workout;
}

function workoutExerciseResultsMarkup(query) {
  const value=String(query||"").trim();
  if(!value)return `<p class="subtle log-search-prompt">Type an exercise, muscle, or equipment name to search ${data.library.length} workouts.</p>`;
  const found=searchExercises(value),visible=found.slice(0,10);
  const hint=closestSearchMessage(value,found);
  if(!visible.length)return `<p class="subtle log-search-prompt">No close matches. Try fewer words or search by muscle or equipment.</p>`;
  return `${hint?`<p class="search-hint">${escapeHTML(hint)}</p>`:""}<p class="subtle log-search-count">${found.length} ${found.length===1?"match":"matches"}${found.length>visible.length?` · showing ${visible.length}`:""}</p>${visible.map(exercise=>`<button type="button" class="log-exercise-option" data-log-add-exercise="${escapeHTML(exercise.id)}" aria-label="Add ${escapeHTML(exercise.name)} to workout"><span><strong>${escapeHTML(exercise.name)}</strong><small>${escapeHTML(exerciseSummary(exercise))}</small></span><span class="exercise-row-cue">Add</span></button>`).join("")}`;
}

function renderWorkoutEditor(name) {
  const lines = logDraft.map((set, index) => {
    const weightField = set.unit === "reps" ? `<div class="set-weight-control"><label class="set-weight-label" for="log-weight-${index}">Weight for set ${index+1} (${workoutWeightUnit})</label><input id="log-weight-slider-${index}" type="range" min="0" max="${workoutWeightUnit === "kg" ? 300 : 600}" step="0.5" data-log-weight-slider="${index}" value="${set.weight || 0}" aria-label="Weight slider for set ${index+1}"><input id="log-weight-${index}" inputmode="decimal" type="number" min="0" step="0.5" data-log-weight="${index}" value="${set.weight || ""}" placeholder="0" aria-label="Weight for set ${index+1}">${set.fromPrevious?`<span class="subtle previous-weight-note">Prefilled from your last ${escapeHTML(set.exercise.name)} log</span>`:""}</div>` : "";
    const cardioLog=set.unit==="min"?`<div class="cardio-log-fields"><div class="grid2"><label>Distance<input type="number" min="0" step="0.1" data-log-cardio="${index}" data-cardio-field="distance" value="${escapeHTML(set.cardioLog?.distance||"")}" placeholder="Optional"></label><label>Unit<select data-log-cardio="${index}" data-cardio-field="distanceUnit"><option ${set.cardioLog?.distanceUnit==="mi"?"selected":""}>mi</option><option ${set.cardioLog?.distanceUnit==="km"?"selected":""}>km</option></select></label></div><label>Resistance, incline, or intervals used<input type="text" data-log-cardio="${index}" data-cardio-field="setting" value="${escapeHTML(set.cardioLog?.setting||"")}" placeholder="e.g. Level 5; 1 min hard / 1 min easy"></label><label>Effort (RPE 1–10)<select data-log-cardio="${index}" data-cardio-field="rpe"><option value="">Not recorded</option>${Array.from({length:10},(_,n)=>n+1).map(value=>`<option value="${value}" ${String(set.cardioLog?.rpe||"")===String(value)?"selected":""}>${value}</option>`).join("")}</select></label></div>`:"";
    return `<div class="log-set"><label><input style="width:18px;min-width:18px;height:18px;min-height:18px;margin:0;padding:0;flex:0 0 18px;appearance:auto;accent-color:var(--red)" type="checkbox" data-log-done="${index}" ${set.done ? "checked" : ""}><span style="text-align:left">${escapeHTML(set.exercise.name)}</span></label><input inputmode="numeric" type="number" min="1" data-log-amount="${index}" value="${set.amount}" aria-label="${set.unit === "min" ? "Duration minutes" : set.unit}">${weightField}${cardioLog}<button class="text-button" type="button" data-remove-log="${index}" aria-label="Remove">×</button></div>`;
  }).join("");
  const planNote=workoutContext?`<p class="subtle">This session will be saved to its plan and included in your workout progress.</p>`:"";
  showModal("Log workout", `<form id="workout-form"><div class="field"><label>Workout name</label><input name="name" value="${escapeHTML(name)}" required></div>${planNote}<div class="grid2"><div class="field"><label>Weight unit</label><select name="weightUnit"><option ${workoutWeightUnit === "lb" ? "selected" : ""}>lb</option><option ${workoutWeightUnit === "kg" ? "selected" : ""}>kg</option></select></div><div class="field"><label for="log-exercise-search">Find an exercise</label><input id="log-exercise-search" type="search" value="${escapeHTML(workoutExerciseSearch)}" placeholder="Search workouts, muscles, or equipment" autocomplete="off"></div></div><div id="log-exercise-results" class="log-exercise-results" aria-live="polite">${workoutExerciseResultsMarkup(workoutExerciseSearch)}</div><div class="row"><span class="field-label">Completed sets and cardio metrics</span><button class="button soft small" type="button" data-action="append-set">Add set</button></div><div>${lines || `<p class="subtle">Search above and tap an exercise to add it.</p>`}</div><div class="modal-actions"><button class="button soft" type="button" data-close>Cancel</button><button class="button primary">Save workout</button></div></form>`);
}
function renderGoals() {
  app.innerHTML = `${heading("Goals", "Set a measurable target and update your progress as you go.")}<button class="button primary" data-action="new-goal">＋ Add a goal</button><h2 class="section-title">Your targets</h2>${data.goals.length ? data.goals.map(goal=>{const progress=Math.max(0,Math.min(1,goal.current/goal.target));return `<section class="card"><div class="row"><strong>${escapeHTML(goal.name)}</strong><button class="text-button" data-edit-goal="${escapeHTML(goal.id)}">Update</button></div><div class="progress"><span style="width:${progress*100}%"></span></div><div class="row subtle"><span>${escapeHTML(goal.current)} / ${escapeHTML(goal.target)} ${escapeHTML(goal.unit)}</span><button class="text-button" data-delete-goal="${escapeHTML(goal.id)}">Remove</button></div></section>`}).join("") : `<div class="card empty"><b>No goals set</b>Add a target you can measure.</div>`}`;
}

function weightGoalSummary(goalText,currentWeight,weightUnit) {
  const text=String(goalText||"");
  const match=text.match(/\b(lose|drop|reduce|cut|shed|gain|add)\s+(?:(?:about|around|approximately)\s+)?(\d+(?:\.\d+)?)\s*(lb|lbs|pound|pounds|kg|kgs|kilogram|kilograms)?\b/i);
  if(!match)return "";
  const amount=Number(match[2]);
  const writtenUnit=String(match[3]||weightUnit).toLowerCase();
  const sourceUnit=writtenUnit.startsWith("k")?"kg":"lb";
  const change=convertWeight(amount,sourceUnit,weightUnit);
  const losing=/^(lose|drop|reduce|cut|shed)$/i.test(match[1]);
  const time=text.match(/\b(?:in|within|over)\s+(\d+(?:\.\d+)?)\s*(days?|weeks?|months?|years?)\b/i);
  const timeframe=time?` over ${time[1]} ${time[2]}`:"";
  const current=Number(currentWeight);
  if(Number.isFinite(current)&&current>0){
    const target=current+(losing?-change:change);
    return `At ${current} ${weightUnit}, this works out to about ${target.toFixed(target%1?1:0)} ${weightUnit}${timeframe}.`;
  }
  return `Goal noted: ${losing?"lose":"gain"} about ${amount} ${sourceUnit}${timeframe}. Add your current weight above to estimate a target weight.`;
}

function genderCategory(value) {
  if(value==="fighter-jet-male")return "man";
  if(value==="fighter-jet-female")return "woman";
  return value==="man"||value==="woman"?value:"";
}

function renderProfile() {
  const profile=data.profile||{};
  const validGenderOptions=["man","woman","prefer-not-to-say","fighter-jet-male","fighter-jet-female"];
  const genderOption=validGenderOptions.includes(profile.genderOption)?profile.genderOption:(profile.gender==="man"||profile.gender==="woman"?profile.gender:"prefer-not-to-say");
  const weightUnit=profile.weightUnit||data.weightUnit||"lb";
  const summary=weightGoalSummary(profile.overallGoal,profile.weight,weightUnit);
  app.innerHTML=`${heading("Profile", "Your personal details and overall goal guide new workout plans.")}
    <p class="safe-note">Profile details, your overall goal, plans, and logs are stored on this phone and included in your backup.</p>
    <form id="profile-form" class="card">
      <span class="eyebrow">About you</span>
      <div class="grid2" style="margin-top:10px"><div class="field"><label for="profile-age">Age</label><input id="profile-age" name="age" type="number" inputmode="numeric" min="1" max="120" step="1" value="${escapeHTML(profile.age??"")}" placeholder="Optional"></div><div class="field"><label for="profile-gender">Gender</label><select id="profile-gender" name="gender"><option value="man" ${genderOption==="man"?"selected":""}>Man</option><option value="woman" ${genderOption==="woman"?"selected":""}>Woman</option><option value="prefer-not-to-say" ${genderOption==="prefer-not-to-say"?"selected":""}>Prefer not to say</option><option value="fighter-jet-male" ${genderOption==="fighter-jet-male"?"selected":""}>Fighter jet (male)</option><option value="fighter-jet-female" ${genderOption==="fighter-jet-female"?"selected":""}>Fighter jet (female)</option></select></div></div>
      <div class="grid2"><div class="field"><label for="profile-weight">Current weight</label><input id="profile-weight" name="weight" type="number" inputmode="decimal" min="0" step="0.1" value="${escapeHTML(profile.weight??"")}" placeholder="Optional"></div><div class="field"><label for="profile-weight-unit">Weight unit</label><select id="profile-weight-unit" name="weightUnit"><option value="lb" ${weightUnit==="lb"?"selected":""}>lb</option><option value="kg" ${weightUnit==="kg"?"selected":""}>kg</option></select></div></div>
      <div class="grid2"><div class="field"><label for="profile-height">Height</label><input id="profile-height" name="height" type="number" inputmode="decimal" min="20" max="300" step="0.1" value="${escapeHTML(profile.height??"")}" placeholder="Optional"><span class="subtle">Enter total inches or centimeters.</span></div><div class="field"><label for="profile-height-unit">Height unit</label><select id="profile-height-unit" name="heightUnit"><option value="in" ${profile.heightUnit==="in"?"selected":""}>inches</option><option value="cm" ${profile.heightUnit==="cm"?"selected":""}>cm</option></select></div></div>
      <div class="field"><label for="profile-activity">Usual activity level</label><select id="profile-activity" name="activityLevel"><option value="" ${!profile.activityLevel?"selected":""}>Choose if you want</option><option value="light" ${profile.activityLevel==="light"?"selected":""}>Mostly seated / light activity</option><option value="some" ${profile.activityLevel==="some"?"selected":""}>Lightly active</option><option value="active" ${profile.activityLevel==="active"?"selected":""}>Active most days</option><option value="very-active" ${profile.activityLevel==="very-active"?"selected":""}>Very active</option></select></div>
      <button class="button soft full" type="submit">Save profile</button>
    </form>
    <form id="global-goal-form" class="card">
      <span class="eyebrow">Overall goal</span>
      <div class="field" style="margin-top:10px"><label for="profile-overall-goal">What are you working toward?</label><textarea id="profile-overall-goal" name="overallGoal" rows="4" placeholder="For example: I want to lose 15 lb in 12 weeks, build strength, improve my cardio, or prepare for a physical job test.">${escapeHTML(profile.overallGoal||"")}</textarea><span class="subtle">This goal is included automatically when you generate a new plan. You can add a session-specific focus in the plan builder.</span></div>
      <div class="field"><label for="profile-overall-target">Training focus</label><select id="profile-overall-target" name="overallTarget"><option value="auto" ${!profile.overallTarget||profile.overallTarget==="auto"?"selected":""}>Auto-detect from my goal</option><option value="Build muscle" ${profile.overallTarget==="Build muscle"?"selected":""}>Build muscle</option><option value="Get stronger" ${profile.overallTarget==="Get stronger"?"selected":""}>Get stronger</option><option value="Improve endurance" ${profile.overallTarget==="Improve endurance"?"selected":""}>Improve endurance</option><option value="General fitness" ${profile.overallTarget==="General fitness"?"selected":""}>General fitness</option></select></div>
      <p id="profile-weight-goal-summary" class="subtle" ${summary?"":"hidden"}>${escapeHTML(summary)}</p>
      <button class="button primary full" type="submit">Save overall goal</button>
    </form>`;
  const form=document.querySelector("#profile-form");
  form.dataset.weightUnit=weightUnit;
  form.dataset.heightUnit=profile.heightUnit||"in";
}

function updateWeightGoalPreview() {
  const form=document.querySelector("#global-goal-form");
  const preview=document.querySelector("#profile-weight-goal-summary");
  if(!form||!preview)return;
  const profileForm=document.querySelector("#profile-form");
  const weight=profileForm?.elements.weight.value||data.profile?.weight||"";
  const unit=profileForm?.elements.weightUnit.value||data.profile?.weightUnit||data.weightUnit||"lb";
  const summary=weightGoalSummary(form.elements.overallGoal.value,weight,unit);
  preview.textContent=summary;
  preview.hidden=!summary;
}

function openGoalEditor(goal = {id:"",name:"",current:0,target:0,unit:""}) {
  showModal(goal.id ? "Update goal" : "New goal", `<form id="goal-form" data-id="${escapeHTML(goal.id)}"><div class="field"><label>Goal</label><input name="name" required value="${escapeHTML(goal.name)}" placeholder="e.g. Cycle 50 miles this month"></div><div class="grid2"><div class="field"><label>Current progress</label><input name="current" type="number" min="0" step="any" required value="${goal.current}"></div><div class="field"><label>Target</label><input name="target" type="number" min="0.01" step="any" required value="${goal.target}"></div></div><div class="field"><label>Unit</label><input name="unit" value="${escapeHTML(goal.unit)}" placeholder="miles, workouts, lb"></div><div class="modal-actions"><button class="button soft" type="button" data-close>Cancel</button><button class="button primary">Save goal</button></div></form>`);
}

function showModal(title, content, options = {}) {
  modal.innerHTML = `<section class="modal" role="dialog" aria-modal="true" aria-label="${escapeHTML(title)}"><div class="modal-head"><h2>${escapeHTML(title)}</h2><button class="modal-close" type="button" data-close aria-label="Close">×</button></div><div id="modal-content">${content}</div></section>`;
  modal.hidden = false;
  modal.dataset.mode = options.plan ? "preview" : "";
  delete modal.dataset.pickerDay;
  delete modal.dataset.pickerSwap;
  delete modal.dataset.pickerQuery;
  modal._previewPlan = options.plan || null;
  modal._exerciseContext = null;
}

function closeModal() { modal.hidden = true; modal.innerHTML = ""; modal._previewPlan = null; modal._exerciseContext = null; workoutContext=null; delete modal.dataset.pickerDay; delete modal.dataset.pickerSwap; delete modal.dataset.pickerQuery; }

function openMissedDay() {
  const plan = getPlan(openPlanId);
  if (!plan) return;
  const count = Math.max(1, plan.days.length - 1);
  showModal("Adjust after a missed day", `<form id="recovery-form" data-plan="${escapeHTML(plan.id)}"><div class="field"><label>Which session did you miss?</label><select name="missed">${plan.days.map(day=>`<option value="${escapeHTML(day.id)}">${plan.calendarStart ? "" : escapeHTML(day.weekday || "Unscheduled") + " · "}${escapeHTML(day.name)}</option>`).join("")}</select></div><div class="field"><label>Sessions you can still do this week</label><select name="remaining">${Array.from({length:Math.max(1,plan.days.length-1)},(_,i)=>`<option value="${i+1}" ${i+1===count?"selected":""}>${i+1}</option>`).join("")}</select></div><p class="subtle">The recovery plan skips the missed session and keeps the remaining sessions in order.</p><div class="modal-actions"><button class="button soft" type="button" data-close>Cancel</button><button class="button primary">Create recovery plan</button></div></form>`);
}

function openScheduleEditor() {
  const plan = getPlan(openPlanId);
  if (!plan) return;
  showModal("Edit workout schedule", `<form id="schedule-form" data-plan="${escapeHTML(plan.id)}">
    <div class="field"><label for="plan-schedule-type">Schedule</label><select id="plan-schedule-type" name="type">
      <option value="weekly">Fixed weekdays</option><option value="calendar" ${plan.calendarStart ? "selected" : ""}>Follow availability calendar</option>
    </select></div>
    <p id="calendar-schedule-note" class="subtle">Sessions cycle in order on available dates. Push reminders use fixed weekdays.</p>
    <fieldset id="fixed-workout-days" class="repeat-options field">
      <legend class="field-label">Choose exactly ${plan.days.length} weekdays</legend>
      ${checkedOptions(weekDays,plan.days.map(day=>day.weekday).filter(Boolean),"weekdays")}
    </fieldset>
    <div class="modal-actions"><button class="button soft" type="button" data-close>Cancel</button><button class="button primary">Save schedule</button></div>
  </form>`);
  updateScheduleEditor(document.querySelector("#schedule-form"));
}

function updateScheduleEditor(form) {
  const follows = form.elements.type.value === "calendar";
  const weekdays = form.querySelector("#fixed-workout-days");
  weekdays.hidden = follows;
  weekdays.disabled = follows;
  form.querySelector("#calendar-schedule-note").hidden = !follows;
}

function openExercisePicker(dayId, swapId = null, query = "") {
  showModal(swapId ? "Swap exercise" : "Add exercise", `<div class="field"><label for="picker-search">Search the exercise library</label><input id="picker-search" type="search" placeholder="Type a name, muscle, or equipment" value="${escapeHTML(query)}"></div><div class="card" id="picker-results">${pickerResults(query,dayId,swapId)}</div>`);
  modal.dataset.pickerDay = dayId;
  modal.dataset.pickerSwap = swapId || "";
  modal.dataset.pickerQuery = query;
}
function pickerResults(query,dayId,swapId) {
  const found=searchExercises(query).slice(0,70);
  return `<div class="picker-result-count">${found.length} ${found.length===1?"result":"results"}</div><p class="search-hint">${escapeHTML(closestSearchMessage(query,found))}</p>${found.map(exerciseSearchRow).join("") || `<div class="empty">No close matches. Try fewer words or a muscle or equipment name.</div>`}`;
}

function chooseExerciseForPlan(exercise,dayId,swapId) {
  const plan=getPlan(openPlanId);
  const day=plan?.days.find(item=>item.id===dayId);
  if(!day||!exercise)return;
  if(swapId){
    const item=day.items.find(entry=>entry.id===swapId);
    if(item){
      item.exercise=exercise;
      if(exercise.pattern==="conditioning"){
        item.role="main";item.cardioStyle=item.cardioStyle||((plan.cardioDifficulty||"moderate")==="easy"?"steady":"intervals");
      }else{
        item.role=item.role||"accessory";item.cardioStyle="";
      }
      const prescription=exercisePrescription(exercise,plan.target,item.role,plan.cardioDifficulty||"moderate");
      item.sets=prescription.sets;item.reps=prescription.reps;item.restSeconds=prescription.restSeconds;
    }
  } else {
    const role=exercise.pattern==="conditioning"?"main":"accessory";
    const prescription=exercisePrescription(exercise,plan.target,role,plan.cardioDifficulty||"moderate");
    day.items.push({id:uid(),exercise,role,cardioStyle:exercise.pattern==="conditioning"?((plan.cardioDifficulty||"moderate")==="easy"?"steady":"intervals"):"",sets:prescription.sets,reps:prescription.reps,restSeconds:prescription.restSeconds});
  }
  closeModal();saveAndRender("Workout updated.");
}

function exportBackup() {
  const file = new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
  const link = document.createElement("a"); link.href = URL.createObjectURL(file); link.download = "rep-atlas-backup.json"; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  toast("Backup saved. Keep the JSON file somewhere safe.");
}

function openBackupMenu() {
  const dark=data.theme==="dark";
  showModal("Settings and backup", `<section class="appearance-setting"><div class="row"><div><strong>Appearance</strong><div class="subtle" id="theme-mode-label">${dark?"Dark":"Light"} mode</div></div><div class="theme-control"><span id="theme-light-label" class="${dark?"":"is-active"}">Light</span><button id="theme-slider" class="theme-switch" type="button" role="switch" aria-label="Dark mode" aria-checked="${dark}" title="Toggle light and dark mode"><span class="theme-switch-thumb" aria-hidden="true"></span></button><span id="theme-dark-label" class="${dark?"is-active":""}">Dark</span></div></div></section><p class="subtle">Your plans and logs stay in this app on this phone. Export a backup before changing phones or clearing website data.</p><div class="stack"><button class="button primary" data-action="export-backup">Save backup file</button><button class="button soft" data-action="import-backup">Restore from a backup file</button></div>`);
}

document.addEventListener("click", event => {
  const button = event.target.closest("button,[data-open-plan]");
  if (!button) { if (event.target === modal) closeModal(); return; }
  if(button.dataset.viewExercise){
    const exercise=data.library.find(item=>item.id===button.dataset.viewExercise)||getPlan(openPlanId)?.days.flatMap(day=>day.items.map(item=>item.exercise)).find(item=>item.id===button.dataset.viewExercise);
    const context=modal.dataset.pickerDay?{source:"picker",dayId:modal.dataset.pickerDay,swapId:modal.dataset.pickerSwap||null,query:modal.dataset.pickerQuery||""}:null;
    openExerciseProfile(exercise,context);
    return;
  }
  if(button.dataset.backExercisePicker){
    const context=modal._exerciseContext;
    if(context?.source==="picker")openExercisePicker(context.dayId,context.swapId,context.query);
    return;
  }
  if(button.dataset.useExercise){
    const context=modal._exerciseContext;
    if(context?.source==="picker")chooseExerciseForPlan(data.library.find(item=>item.id===button.dataset.useExercise),context.dayId,context.swapId);
    return;
  }
  if(button.id==="theme-slider"){
    data.theme=data.theme==="dark"?"light":"dark";
    const dark=data.theme==="dark";
    persist();applyTheme();
    const label=document.querySelector("#theme-mode-label");if(label)label.textContent=`${dark?"Dark":"Light"} mode`;
    button.setAttribute("aria-checked",String(dark));
    document.querySelector("#theme-light-label")?.classList.toggle("is-active",!dark);
    document.querySelector("#theme-dark-label")?.classList.toggle("is-active",dark);
    return;
  }
  if(button.dataset.deleteWorkout){
    const workout=data.history.find(item=>item.id===button.dataset.deleteWorkout);
    if(!workout)return;
    if(confirm(`Delete the logged workout “${workout.name||"Workout"}”? This cannot be undone.`)){
      if(!modal.hidden)closeModal();
      if(removeWorkoutRecord(workout.id))saveAndRender("Workout deleted.");
    }
    return;
  }
  if(button.dataset.viewWorkoutDay){openWorkoutDay(button.dataset.viewWorkoutDay);return;}
  if (button.dataset.action === "open-shared-plan-in-app") { void handoffSharedPlanToApp(); return; }
  if (button.dataset.action === "select-shared-plan-handoff-link") { selectSharedPlanHandoffLink(); return; }
  if (button.dataset.action === "import-shared-plan") { openSharedPlanImport(); return; }
  if (button.dataset.action === "import-shared-plan-file") { closeModal(); document.querySelector("#plan-file").click(); return; }
  if (button.dataset.action === "share-plan") {
    const plan = getPlan(button.dataset.planId);
    if (plan) void shareWorkoutPlan(plan);
    return;
  }
  if (button.dataset.action === "save-shared-plan-draft") {
    if (saveSharedPlanDraft()) saveAndRender("Your copy of the shared plan is saved.");
    return;
  }
  if(button.dataset.logAddExercise){
    if(!appendWorkoutSet(button.dataset.logAddExercise)){toast("That exercise could not be added.");return;}
    const name=document.querySelector('#workout-form [name="name"]')?.value||"Workout";
    renderWorkoutEditor(name);
    return;
  }
  if(button.dataset.calendarShift){calendarMonth.setMonth(calendarMonth.getMonth()+Number(button.dataset.calendarShift));render();return;}
  if(button.dataset.availabilityDate){
    const date = button.dataset.availabilityDate;
    const available = !isAvailable(date);
    data.availability = data.availability.filter(value => value !== date);
    data.unavailableDates = data.unavailableDates.filter(value => value !== date);
    if (available && !ruleIncludes(date)) data.availability = [...data.availability, date].sort();
    if (!available && ruleIncludes(date)) data.unavailableDates = [...data.unavailableDates, date].sort();
    saveAndRender(available ? "Day marked available." : "Day marked unavailable.");
    document.querySelector(`[data-availability-date="${date}"]`)?.focus({preventScroll:true});
    return;
  }
  if (button.dataset.action === "edit-availability") { openAvailabilityEditor(); return; }
  if (button.dataset.action === "remove-availability-rule") {
    setAvailabilityRule(null);
    closeModal();
    saveAndRender("Repeating schedule removed.");
    return;
  }
  if (button.dataset.action === "clear-availability") {
    const today = dateKey(new Date());
    data.availability = data.availability.filter(date => date < today);
    data.unavailableDates = data.unavailableDates.filter(date => date < today);
    saveAndRender("Individual date edits reset.");
    return;
  }
  if (button.matches(".tab")) { tab = button.dataset.tab; openPlanId = null; render(); }
  if (button.id === "backup-button") openBackupMenu();
  if (button.dataset.openPlan) { openPlanId = button.dataset.openPlan; render(); }
  if (button.dataset.action === "new-plan") openBuilder();
  if (button.dataset.action === "back-plans") { openPlanId=null; render(); }
  if (button.dataset.action === "edit-schedule") openScheduleEditor();
  if (button.dataset.action === "missed") openMissedDay();
  if (button.dataset.action === "new-exercise") openExerciseEditor();
  if (button.dataset.action === "new-goal") openGoalEditor();
  if (button.dataset.action === "new-workout") openWorkoutEditor();
  if (button.dataset.action === "export-backup") exportBackup();
  if (button.dataset.action === "import-backup") { closeModal(); document.querySelector("#restore-file").click(); }
  if (button.dataset.action === "save-preview" && modal._previewPlan) { modal._previewPlan.createdAt=new Date().toISOString(); data.plans.unshift(modal._previewPlan); closeModal(); saveAndRender("Plan saved."); }
  if (button.dataset.action === "edit-preview") openBuilder(modal._builderDraft);
  if (button.dataset.action === "delete-plan" && openPlanId) { if (confirm("Delete this plan?")) { data.plans=data.plans.filter(plan=>plan.id!==openPlanId); openPlanId=null; saveAndRender("Plan deleted."); } }
  if (button.dataset.logDay) { const plan=getPlan(button.dataset.planId||openPlanId); const day=plan?.days.find(item=>item.id===button.dataset.logDay); if(day) openWorkoutEditor(day,plan,button.dataset.scheduledFor||null); }
  if (button.dataset.addExercise) openExercisePicker(button.dataset.addExercise);
  if (button.dataset.swap) openExercisePicker(button.dataset.day,button.dataset.swap);
  if (button.dataset.editExercise) openExerciseEditor(data.library.find(item=>item.id===button.dataset.editExercise),modal._exerciseContext);
  if (button.dataset.editGoal) openGoalEditor(data.goals.find(item=>item.id===button.dataset.editGoal));
  if (button.dataset.deleteGoal) { data.goals=data.goals.filter(goal=>goal.id!==button.dataset.deleteGoal); saveAndRender("Goal removed."); }
  if (button.dataset.adjust) {
    const [field,dayId,itemId]=button.dataset.adjust.split(":"); const item=getPlan(openPlanId)?.days.find(day=>day.id===dayId)?.items.find(entry=>entry.id===itemId);
    if(item) { item[field]=Math.max(1,Math.min(field==="sets"?10:300,item[field]+Number(button.dataset.delta))); saveAndRender(); }
  }
  if (button.dataset.close !== undefined) closeModal();
  if (button.dataset.removeLog) { logDraft.splice(Number(button.dataset.removeLog),1); const name=document.querySelector('#workout-form [name="name"]')?.value||"Workout";renderWorkoutEditor(name); }
  if (button.dataset.action === "append-set") {
    const name=document.querySelector('#workout-form [name="name"]')?.value||"Workout";
    if(!appendWorkoutSet()){toast("Search for an exercise first.");return;}
    renderWorkoutEditor(name);
  }
  if (button.dataset.pickExercise) {
    chooseExerciseForPlan(data.library.find(item=>item.id===button.dataset.pickExercise),modal.dataset.pickerDay,modal.dataset.pickerSwap);
  }
});

document.addEventListener("input", event => {
  if(event.target.id==="library-search"){librarySearch=event.target.value;drawLibraryResults();}
  if(event.target.id==="log-exercise-search"){
    workoutExerciseSearch=event.target.value;
    const results=document.querySelector("#log-exercise-results");
    if(results)results.innerHTML=workoutExerciseResultsMarkup(workoutExerciseSearch);
  }
  if(event.target.id==="picker-search"){const query=event.target.value;modal.dataset.pickerQuery=query;const day=modal.dataset.pickerDay;modal.querySelector("#picker-results").innerHTML=pickerResults(query,day,modal.dataset.pickerSwap);}
  if(event.target.id==="goal-text")cardioDifficultyHint(event.target.form);
  if(event.target.form?.id==="global-goal-form"||event.target.form?.id==="profile-form")updateWeightGoalPreview();
  if (["plan-start-date", "plan-follow-calendar"].includes(event.target.id)) updateBuilderSchedule(event.target.form);
  if (["availability-type", "availability-duration", "availability-start", "cycle-length"].includes(event.target.id)) updateAvailabilityEditor(event.target.form);
  if (event.target.id === "plan-schedule-type") updateScheduleEditor(event.target.form);
  if(event.target.dataset.logDone!==undefined) logDraft[Number(event.target.dataset.logDone)].done=event.target.checked;
  if(event.target.dataset.logAmount!==undefined) logDraft[Number(event.target.dataset.logAmount)].amount=Number(event.target.value)||0;
  if(event.target.dataset.logCardio!==undefined){const set=logDraft[Number(event.target.dataset.logCardio)];set.cardioLog||={distance:"",distanceUnit:"mi",setting:"",rpe:""};set.cardioLog[event.target.dataset.cardioField]=event.target.value;}
  if(event.target.dataset.logWeight!==undefined||event.target.dataset.logWeightSlider!==undefined){const index=Number(event.target.dataset.logWeight??event.target.dataset.logWeightSlider),weight=Math.max(0,Number(event.target.value)||0),number=document.querySelector('[data-log-weight="'+index+'"]'),slider=document.querySelector('[data-log-weight-slider="'+index+'"]');logDraft[index].weight=weight;if(number&&number!==event.target)number.value=weight?String(weight):"";if(slider&&slider!==event.target){if(weight>Number(slider.max))slider.max=String(Math.ceil(weight/50)*50);slider.value=String(weight)}}
});

document.addEventListener("change",event=>{
  if(event.target.id==="progress-exercise"){progressExerciseId=event.target.value;renderProgress();}
  if(event.target.name==="cardioDifficulty"&&event.target.form?.id==="plan-form")cardioDifficultyHint(event.target.form);
  if(event.target.form?.id==="profile-form"&&event.target.name==="weightUnit"){
    const input=event.target.form.elements.weight;
    const previous=event.target.form.dataset.weightUnit||data.profile?.weightUnit||data.weightUnit||"lb";
    if(input.value&&previous!==event.target.value)input.value=Number(convertWeight(input.value,previous,event.target.value).toFixed(1));
    event.target.form.dataset.weightUnit=event.target.value;
    updateWeightGoalPreview();
  }
  if(event.target.form?.id==="profile-form"&&event.target.name==="heightUnit"){
    const input=event.target.form.elements.height;
    const previous=event.target.form.dataset.heightUnit||data.profile?.heightUnit||"in";
    if(input.value&&previous!==event.target.value)input.value=Number((event.target.value==="cm"?Number(input.value)*2.54:Number(input.value)/2.54).toFixed(1));
    event.target.form.dataset.heightUnit=event.target.value;
  }
  if(event.target.dataset.planCardioDifficulty){
    const plan=getPlan(event.target.dataset.planCardioDifficulty);
    if(plan){plan.cardioDifficulty=event.target.value;plan.progressionGuidance=progressionGuidance(plan.target,[plan.overallGoal,plan.goal].filter(Boolean).join(". "),plan.split,plan.cardioDifficulty);plan.days.forEach(day=>day.items.forEach(item=>{if(item.exercise.pattern==="conditioning")item.reps=cardioDurationFor(item.exercise,plan.cardioDifficulty);}));saveAndRender(`Cardio intensity changed to ${cardioDifficultyName(plan.cardioDifficulty)}.`);}
  }
  if(event.target.form?.id==="workout-form"&&event.target.name==="weightUnit"){
    const next=event.target.value,previous=workoutWeightUnit;
    if(next!==previous){
      logDraft.forEach((set,index)=>{
        if(set.unit!=="reps")return;
        set.weight=Number(convertWeight(set.weight,previous,next).toFixed(1));
        const number=document.querySelector(`[data-log-weight="${index}"]`),slider=document.querySelector(`[data-log-weight-slider="${index}"]`),labelNode=document.querySelector(`label[for="log-weight-${index}"]`);
        if(number)number.value=set.weight?String(Number(set.weight.toFixed(1))):"";
        if(slider){slider.max=String(Math.max(next==="kg"?300:600,Math.ceil(set.weight/50)*50));slider.value=String(set.weight||0);}
        if(labelNode)labelNode.textContent=`Weight for set ${index+1} (${next})`;
      });
      workoutWeightUnit=next;
    }
  }
  if(event.target.dataset.logCardio!==undefined){const set=logDraft[Number(event.target.dataset.logCardio)];set.cardioLog||={distance:"",distanceUnit:"mi",setting:"",rpe:""};set.cardioLog[event.target.dataset.cardioField]=event.target.value;}
});

document.addEventListener("submit", event => {
  event.preventDefault();const form=event.target;const values=new FormData(form);
  if (form.id === "shared-plan-link-form") {
    const sharedUrl = String(values.get("sharedPlanUrl") || "").trim();
    const token = sharedPlanTokenFromUrl(sharedUrl);
    if (!token) { toast("Paste a valid Rep Atlas shared plan link."); return; }
    void openSharedPlanLink(sharedUrl).then(opened => { if (opened) closeModal(); });
    return;
  }
  if (form.id === "availability-form") {
    const type = values.get("type");
    const start = values.get("start");
    const end = values.get("duration") === "date" ? values.get("end") : null;
    const rule = {type, start, end};
    if (type === "weekly") {
      rule.weekdays = weekDays.filter(day => values.getAll("weekdays").includes(day));
    } else {
      const trainingDays = new Set(values.getAll("cycleDay"));
      rule.pattern = Array.from({length:Number(values.get("cycleLength"))}, (_, index) => trainingDays.has(String(index)));
    }
    if (!validAvailabilityRule(rule)) { toast("Choose at least one training day and a valid date range."); return; }
    setAvailabilityRule(rule);
    const visibleStart = rule.start > dateKey(new Date()) ? parseDateKey(rule.start) : new Date();
    calendarMonth = new Date(visibleStart.getFullYear(), visibleStart.getMonth(), 1);
    closeModal();
    saveAndRender("Repeating availability saved.");
    return;
  }
  if(form.id==="profile-form"){
    const previous=data.profile||{};
    const age=String(values.get("age")||"").trim();
    const weight=String(values.get("weight")||"").trim();
    const height=String(values.get("height")||"").trim();
    const genderOption=String(values.get("gender")||"prefer-not-to-say");
    const savedProfile={...previous};
    delete savedProfile.genderDetails;
    data.profile={...savedProfile,age:age?Number(age):"",gender:genderCategory(genderOption),genderOption,weight:weight?Number(weight):"",weightUnit:values.get("weightUnit")||"lb",height:height?Number(height):"",heightUnit:values.get("heightUnit")||"in",activityLevel:String(values.get("activityLevel")||"")};
    data.weightUnit=data.profile.weightUnit;
    persist();updateWeightGoalPreview();toast("Profile saved.");
    return;
  }
  if(form.id==="global-goal-form"){
    data.profile||={};
    data.profile.overallGoal=String(values.get("overallGoal")||"").trim();
    data.profile.overallTarget=String(values.get("overallTarget")||"auto");
    persist();updateWeightGoalPreview();toast(data.profile.overallGoal?"Overall goal saved and will guide new plans.":"Overall goal cleared.");
    return;
  }
  if(form.id==="plan-form"){
    const draft = {
      goal: String(values.get("goal")).trim(), target: values.get("target"), split: values.get("split"),
      variation: Number(values.get("variation")), startDate: values.get("startDate"), gear: values.getAll("gear"),
      includeCardio: values.has("includeCardio"), followsCalendar: values.has("followsCalendar"), cardioDifficulty: values.get("cardioDifficulty")
    };
    const scheduledDates = builderDates(draft.startDate, draft.followsCalendar);
    if (!scheduledDates.length) { toast("Choose a start date with available training days."); return; }
    const sessionGoal=draft.goal;
    const overallGoal=String(data.profile?.overallGoal||"").trim();
    const generationGoal=[overallGoal,sessionGoal].filter(Boolean).join(". ");
    const goal=sessionGoal||overallGoal||"General fitness";
    const {split, includeCardio, variation} = draft;
    const profileTarget=data.profile?.overallTarget;
    const target = draft.target === "auto" ? (profileTarget&&profileTarget!=="auto"?profileTarget:targetFor(generationGoal)) : draft.target;
    const cardioDifficulty=draft.cardioDifficulty==="auto"?cardioDifficultyForGoal(generationGoal):draft.cardioDifficulty;
    const gear = new Set(draft.gear);
    if (split !== "Cardio" && ![...gear].some(option=>option!=="cardio")) { toast("Choose at least one strength equipment option, such as bodyweight, dumbbells, or a barbell."); return; }
    if (split === "Cardio" || includeCardio || target === "Improve endurance") {
      gear.add("bodyweight");
      gear.add("cardio");
    }
    const weekdays = scheduledDates.map(weekdayForDate);
    const plan = makePlan({goal,overallGoal,generationGoal,target,split,count:weekdays.length,variation,gear:[...gear],focus:focusFor(generationGoal),weekdays,scheduledDates,includeCardio,cardioDifficulty});
    if (draft.followsCalendar) plan.calendarStart = draft.startDate;
    previewPlan(plan, draft);
  }
  if(form.id==="recovery-form"){
    const plan=getPlan(values.get("plan")||form.dataset.plan);const missedIndex=plan?.days.findIndex(day=>day.id===values.get("missed"));
    if(!plan||missedIndex<0)return;
    const gear=[...new Set(plan.days.flatMap(day=>day.items.map(item=>item.exercise.gear)))];
    const remaining=Number(values.get("remaining"));const orderedDays=[...plan.days.slice(missedIndex+1),...plan.days.slice(0,missedIndex)];const recoveryWeekdays=orderedDays.length>=remaining?orderedDays.slice(0,remaining).map(day=>day.weekday):defaultWeeklyDays(remaining);
    const recovery=makePlan({goal:`Back on track · ${plan.goal}`,overallGoal:plan.overallGoal||"",target:plan.target,split:plan.split,count:remaining,variation:plan.variation??0,gear:gear.length?gear:["bodyweight"],focus:plan.focus,weekdays:recoveryWeekdays,includeCardio:plan.includeCardio,startIndex:missedIndex+1,cardioDifficulty:plan.cardioDifficulty||"moderate"});
    recovery.createdAt=new Date().toISOString();
    if (plan.calendarStart) {
      const today = dateKey(new Date());
      recovery.calendarStart = plan.calendarStart > today ? plan.calendarStart : today;
    }
    data.plans.unshift(recovery);closeModal();openPlanId=recovery.id;saveAndRender("Recovery schedule saved.");
  }
  if(form.id==="schedule-form"){
    const plan=getPlan(values.get("plan")||form.dataset.plan);if(!plan)return;
    if (values.get("type") === "calendar") {
      plan.calendarStart ||= dateKey(new Date());
      closeModal();
      saveAndRender("Plan now follows your calendar.");
      return;
    }
    const selected=new Set(values.getAll("weekdays"));
    if(selected.size!==plan.days.length){toast(`Choose exactly ${plan.days.length} days for this plan.`);return;}
    const ordered=weekDays.filter(day=>selected.has(day));plan.days.forEach((day,index)=>{day.weekday=ordered[index];day.scheduledDate=null;});
    delete plan.calendarStart;
    delete plan.calendarOffset;
    closeModal();saveAndRender("Weekly schedule updated.");
  }
  if(form.id==="exercise-form"){
    const id=form.dataset.id||uid();const primaryMuscles=values.getAll("primaryMuscles"),secondaryMuscles=values.getAll("secondaryMuscles"),targetMuscles=[...new Set([...primaryMuscles,...secondaryMuscles])];
    const exercise=withExerciseDetails({id,name:String(values.get("name")).trim(),pattern:values.get("pattern"),gear:values.get("gear"),muscles:targetMuscles,primaryMuscles,secondaryMuscles,description:String(values.get("description")||"").trim(),specificEquipment:String(values.get("specificEquipment")||"").trim(),instructions:String(values.get("instructions")||"").split(/\r?\n/).map(step=>step.trim()).filter(Boolean)});
    if(!exercise.muscles.length){toast("Select at least one muscle group.");return;}
    const index=data.library.findIndex(item=>item.id===id);if(index>=0)data.library[index]=exercise;else data.library.push(exercise);
    data.plans.forEach(plan=>plan.days.forEach(day=>day.items.forEach(item=>{if(item.exercise.id===id)item.exercise=exercise;})));
    const context=modal._exerciseContext;
    if(context?.source==="picker"){persist();openExerciseProfile(exercise,context);return;}
    closeModal();saveAndRender("Exercise saved.");
  }
  if(form.id==="goal-form"){
    const goal={id:form.dataset.id||uid(),name:String(values.get("name")).trim(),current:Number(values.get("current")),target:Number(values.get("target")),unit:String(values.get("unit")).trim()};
    if(!Number.isFinite(goal.current)||!Number.isFinite(goal.target)||goal.target<=0)return;
    const index=data.goals.findIndex(item=>item.id===goal.id);if(index>=0)data.goals[index]=goal;else data.goals.push(goal);closeModal();saveAndRender("Goal saved.");
  }
  if(form.id==="workout-form"){
    const completed=logDraft.filter(set=>set.done&&set.amount>0&&set.weight>=0).map(({exercise,amount,weight,unit,cardioLog})=>({exercise,amount,weight,unit,...(unit==="min"&&cardioLog?{cardioLog:{...cardioLog}}:{})}));
    if(!completed.length){toast("Check off at least one completed set.");return;}
    data.weightUnit=values.get("weightUnit");
    const workout=createWorkoutRecord(values.get("name"),completed,data.weightUnit,workoutContext);
    data.history.push(workout);closeModal();saveAndRender("Workout logged.");
  }
});

document.querySelector("#restore-file").addEventListener("change",async event=>{
  const file=event.target.files[0];if(!file)return;
  try{const restored=JSON.parse(await file.text());if(!Array.isArray(restored.library)||!Array.isArray(restored.plans)||!Array.isArray(restored.goals)||!Array.isArray(restored.history))throw new Error();data=restored;normalizePlans();persist();render();toast("Backup restored.");}
  catch{toast("That backup file could not be opened.");}event.target.value="";
});
document.querySelector("#plan-file").addEventListener("change",async event=>{
  const file=event.target.files[0];if(!file)return;
  try{
    if(file.size>2*1024*1024)throw new Error("Plan file is too large.");
    const plan=stageSharedPlan(JSON.parse(await file.text()));
    openPlanId=plan.id;
    tab="plans";
    render();toast("Review the plan and save a copy when you are ready.");
  }catch{toast("That file is not a supported Rep Atlas plan.");}
  event.target.value="";
});
if (window.launchQueue && typeof window.launchQueue.setConsumer === "function") {
  window.launchQueue.setConsumer(receiveAppLaunch);
}
start().catch(()=>{app.innerHTML=`<div class="card empty"><b>Could not load Rep Atlas</b>Please reopen this page while connected to the internet once.</div>`;});



workoutExerciseSearch = "";
logSelectedExerciseId = "";
function workoutsForDate(date) {
  return data.history.filter(workout => workoutDateKey(workout) === date).sort((a,b) => new Date(a.date) - new Date(b.date));
}
function openWorkoutDay(date) {
  const workouts = workoutsForDate(date);
  const title = parseDateKey(date).toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"});
  showModal("Workouts · " + title, workouts.length ? workouts.map(workout => historyCard(workout,false)).join("") : '<div class="card empty">No workouts logged on this day.</div>');
}
function removeWorkoutRecord(workoutId) {
  const originalLength = data.history.length;
  data.history = data.history.filter(workout => workout.id !== workoutId);
  return data.history.length < originalLength;
}
function workoutLogSet(exercise) {
  const unit = exercise.pattern === "conditioning" ? "min" : /plank|hold|wall sit/i.test(exercise.name) ? "sec" : "reps";
  return {exercise,amount:unit === "min" ? cardioDurationFor(exercise) : unit === "sec" ? 30 : 10,weight:0,unit,done:false,cardioLog:unit === "min" ? {distance:"",distanceUnit:"mi",setting:"",rpe:""} : null};
}
function appendWorkoutSet(exerciseId = logSelectedExerciseId) {
  const exercise = data.library.find(item => item.id === exerciseId);
  if (!exercise) return false;
  logSelectedExerciseId = exercise.id;
  logDraft.push(workoutLogSet(exercise));
  return true;
}
function workoutExerciseResultsMarkup(query) {
  const value = String(query || "").trim();
  if (!value) return '<p class="subtle log-search-prompt">Type an exercise, muscle, or equipment name to search ' + data.library.length + ' workouts.</p>';
  const found = searchExercises(value), visible = found.slice(0,10), hint = closestSearchMessage(value,found);
  if (!visible.length) return '<p class="subtle log-search-prompt">No close matches. Try fewer words or search by muscle or equipment.</p>';
  return (hint ? '<p class="search-hint">' + escapeHTML(hint) + '</p>' : '') + '<p class="subtle log-search-count">' + found.length + ' ' + (found.length === 1 ? 'match' : 'matches') + (found.length > visible.length ? ' · showing ' + visible.length : '') + '</p>' + visible.map(exercise => '<button type="button" class="log-exercise-option" data-log-add-exercise="' + escapeHTML(exercise.id) + '" aria-label="Add ' + escapeHTML(exercise.name) + ' to workout"><span><strong>' + escapeHTML(exercise.name) + '</strong><small>' + escapeHTML(exerciseSummary(exercise)) + '</small></span><span class="exercise-row-cue">Add</span></button>').join('');
}
