const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {randomUUID} = require("node:crypto");

const appPath = path.join(__dirname, "..", "app.js");
let source = fs.readFileSync(appPath, "utf8");
const bootstrapIndex = source.lastIndexOf("start().catch(");
assert.notEqual(bootstrapIndex, -1, "app startup call should be present");
source = source.slice(0, bootstrapIndex) + `
globalThis.__repAtlasTest = {
  targetFor, goalRequestsCardio, focusFor, weightGoalSummary, makePlan, renderProfile,
  genderCategory, renderAvailabilityCalendar, workoutsForDate, workoutExerciseResultsMarkup,
  removeWorkoutRecord, workoutLogSet, createWorkoutRecord, sharedPlanDocument, importSharedPlan,
  encodeSharedPlanPayload, decodeSharedPlanPayload, sharedPlanUrl, sharedPlanTokenFromUrl, stageSharedPlan, saveSharedPlanDraft,
  isIOSBrowser, isStandaloneAppContext,
  getSharedDraft() { return sharedImportDraft; },
  getData() { return data; },
  setData(value) { data = value; sharedImportDraft = null; },
  getProfileMarkup() { return document.querySelector("#profile-form").innerHTML; }
};
`;

const inertElement = {addEventListener() {}, dataset: {}};
const context = {
  crypto: {randomUUID},
  TextEncoder, TextDecoder, Blob, CompressionStream, DecompressionStream, btoa, atob, URL, URLSearchParams,
  location: {hash:"",href:"https://example.test/rep-atlas-free/",origin:"https://example.test"},
  navigator: {userAgent:"",platform:"",maxTouchPoints:0,standalone:false},
  window: {matchMedia:()=>({matches:false}),history: {replaceState() {}}},
  document: {
    querySelector() { return inertElement; },
    querySelectorAll() { return []; },
    addEventListener() {}
  }
};
vm.createContext(context);
vm.runInContext(source, context, {filename: appPath});
const app = context.__repAtlasTest;

test("plain-language weight-loss goals map to endurance training", () => {
  const goal = "I want to lose 15 lb in 12 weeks";
  assert.equal(app.targetFor(goal), "Improve endurance");
  assert.equal(app.goalRequestsCardio(goal), true);
});

test("profile offers five gender labels and maps fighter jet choices to male or female", () => {
  app.setData({profile:{gender:"selfDescribe",genderDetails:"legacy value"}});
  app.renderProfile();
  const markup = app.getProfileMarkup();
  const genderSelect = markup.match(/<select id="profile-gender"[\s\S]*?<\/select>/)?.[0] || "";
  const options = Array.from(genderSelect.matchAll(/<option\b[^>]*>(.*?)<\/option>/g), match => match[1]);
  assert.deepEqual(options, ["Man", "Woman", "Prefer not to say", "Fighter jet (male)", "Fighter jet (female)"]);
  assert.match(genderSelect, /<option value="prefer-not-to-say" selected>Prefer not to say<\/option>/);
  assert.equal(app.genderCategory("fighter-jet-male"), "man");
  assert.equal(app.genderCategory("fighter-jet-female"), "woman");
  assert.doesNotMatch(markup, /Non-binary|Self describe|Describe your gender|genderDetails/);
});

test("workout logging search returns close exercise matches", () => {
  app.setData({library:[
    {id:"bench-press",name:"Barbell Bench Press",pattern:"push",gear:"barbell",muscles:["chest"]},
    {id:"squat",name:"Barbell Squat",pattern:"squat",gear:"barbell",muscles:["quads"]}
  ]});
  const markup=app.workoutExerciseResultsMarkup("benchpress");
  assert.match(markup,/data-log-add-exercise="bench-press"/);
  assert.match(markup,/Barbell Bench Press/);
  assert.doesNotMatch(markup,/data-log-add-exercise="squat"/);
});

test("logged workout dates are marked on the availability calendar", () => {
  const now=new Date();
  const key=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
  app.setData({availability:[],unavailableDates:[],availabilityRule:null,history:[
    {id:"logged-1",name:"Strength session",date:new Date(now.getFullYear(),now.getMonth(),now.getDate(),12).toISOString(),sets:[]}
  ]});
  const markup=app.renderAvailabilityCalendar();
  assert.match(markup,new RegExp(`data-view-workout-day="${key}"`));
  assert.match(markup,/calendar-workout-mark/);
  assert.deepEqual(Array.from(app.workoutsForDate(key),workout=>workout.name),["Strength session"]);
});

test("deleting a workout removes only that saved log", () => {
  app.setData({history:[{id:"keep",name:"Keep"},{id:"delete",name:"Delete"}]});
  assert.equal(app.removeWorkoutRecord("delete"),true);
  assert.equal(app.removeWorkoutRecord("missing"),false);
  assert.deepEqual(Array.from(app.workoutsForDate("invalid"),workout=>workout.id),[]);
});

test("sets added from search get a useful cardio logging preset", () => {
  const exercise={id:"skierg-intervals",name:"SkiErg Intervals",pattern:"conditioning",gear:"cardio",muscles:[]};
  const set=app.workoutLogSet(exercise);
  assert.equal(set.unit,"min");
  assert.ok(set.amount>0);
  assert.equal(set.cardioLog.distanceUnit,"mi");
});

test("scheduled plan completion records its plan day and scheduled date", () => {
  const workout=app.createWorkoutRecord("Push day",[{amount:10,unit:"reps"}],"lb",{
    planId:"plan-1",planDayId:"day-2",scheduledFor:"2026-11-30"
  },"2026-11-30T18:00:00.000Z");
  assert.equal(workout.planId,"plan-1");
  assert.equal(workout.planDayId,"day-2");
  assert.equal(workout.scheduledFor,"2026-11-30");
  assert.equal(workout.date,"2026-11-30T18:00:00.000Z");
});

test("weight goals estimate a target weight and preserve the timeframe", () => {
  const summary = app.weightGoalSummary("Lose 15 lb in 12 weeks", 200, "lb");
  assert.equal(summary, "At 200 lb, this works out to about 185 lb over 12 weeks.");
});

test("overall and session goals combine their muscle focus", () => {
  const muscles = Array.from(app.focusFor("Lose weight and improve cardio; add chest and back work"));
  assert.ok(muscles.includes("chest"));
  assert.ok(muscles.includes("upperBack"));
  assert.ok(muscles.includes("lats"));
});

test("generated plans retain the global goal and add cardio when it requests weight loss", () => {
  const library = [
    {id:"push-up",name:"Bodyweight Push-up",pattern:"push",gear:"bodyweight",muscles:["chest","triceps"],primaryMuscles:["chest"],secondaryMuscles:["triceps"]},
    {id:"row",name:"Inverted Row",pattern:"pull",gear:"bodyweight",muscles:["upperBack","lats"],primaryMuscles:["upperBack"],secondaryMuscles:["lats"]},
    {id:"squat",name:"Bodyweight Squat",pattern:"squat",gear:"bodyweight",muscles:["quads","glutes"],primaryMuscles:["quads"],secondaryMuscles:["glutes"]},
    {id:"bridge",name:"Glute Bridge",pattern:"hinge",gear:"bodyweight",muscles:["glutes","hamstrings"],primaryMuscles:["glutes"],secondaryMuscles:["hamstrings"]},
    {id:"plank",name:"Plank",pattern:"core",gear:"bodyweight",muscles:["abs"],primaryMuscles:["abs"],secondaryMuscles:[]},
    {id:"skierg-intervals",name:"SkiErg Intervals",pattern:"conditioning",gear:"cardio",muscles:[],primaryMuscles:[],secondaryMuscles:[]}
  ];
  app.setData({library});
  const globalGoal = "I want to lose 15 lb in 12 weeks";
  const sessionGoal = "Add extra chest focus";
  const plan = app.makePlan({
    goal:sessionGoal,
    overallGoal:globalGoal,
    target:"Build muscle",
    split:"Full body",
    count:1,
    variation:0,
    gear:["bodyweight","cardio"],
    focus:Array.from(app.focusFor(`${globalGoal}; ${sessionGoal}`)),
    weekdays:["Monday"],
    cardioDifficulty:"moderate"
  });
  assert.equal(plan.overallGoal, globalGoal);
  assert.equal(plan.includeCardio, true);
  assert.ok(plan.days[0].items.some(item => item.exercise.pattern === "conditioning"));
  assert.ok(plan.focus.includes("chest"));
});

test("shared plan export keeps workout details and leaves personal data out", () => {
  const plan = {
    id:"private-plan-id", goal:"Build cardio capacity", overallGoal:"Private global goal", target:"Improve endurance",
    split:"Full body", focus:["chest"], variation:1, variationName:"Compound focus", includeCardio:true,
    cardioDifficulty:"hard", calendarStart:"2026-11-28", createdAt:"private timestamp",
    days:[{id:"private-day-id",name:"Ski intervals",weekday:"Tuesday",scheduledDate:"2026-12-01",items:[{
      id:"private-item-id",role:"main",cardioStyle:"intervals",sets:5,reps:4,restSeconds:120,
      exercise:{id:"skierg-intervals",name:"SkiErg Intervals",pattern:"conditioning",gear:"cardio",muscles:["lats"],primaryMuscles:["lats"],secondaryMuscles:[],description:"Hard ski-pull intervals.",specificEquipment:"SkiErg machine",instructions:["Drive down through the handles."]}
    }]}]
  };
  const shared = app.sharedPlanDocument(plan);
  assert.equal(shared.format,"rep-atlas-plan");
  assert.equal(shared.version,1);
  assert.equal(shared.plan.days[0].items[0].exercise.specificEquipment,"SkiErg machine");
  assert.equal(shared.plan.days[0].items[0].cardioStyle,"intervals");
  assert.equal(shared.plan.days[0].items[0].restSeconds,120);
  const json=JSON.stringify(shared);
  for(const privateValue of ["private-plan-id","private global goal","calendarStart","scheduledDate","createdAt","private-day-id","private-item-id"]){
    assert.equal(json.includes(privateValue),false,`${privateValue} should not be shared`);
  }
});

test("shared plan import creates a usable copy with fresh IDs and exercise instructions", () => {
  const library=[];
  app.setData({library,plans:[],history:[],goals:[]});
  const shared={format:"rep-atlas-plan",version:1,plan:{
    goal:"SkiErg intervals",target:"Improve endurance",split:"Full body",focus:["lats"],includeCardio:true,cardioDifficulty:"hard",
    days:[{name:"Power day",weekday:"Thursday",scheduledDate:"2026-12-03",items:[{
      role:"main",cardioStyle:"power",sets:6,reps:5,restSeconds:90,
      exercise:{id:"shared-ski",name:"Custom SkiErg Power",pattern:"conditioning",gear:"cardio",muscles:["lats"],primaryMuscles:["lats"],secondaryMuscles:[],description:"Drive each pull with the whole body.",specificEquipment:"SkiErg with damper at 4",instructions:["Reach tall.","Drive down hard."]}
    }]}]
  }};
  const plan=app.importSharedPlan(shared);
  assert.equal(plan.goal,"SkiErg intervals");
  assert.equal(plan.days[0].weekday,"Thursday");
  assert.equal(plan.days[0].scheduledDate,null);
  assert.equal(plan.days[0].items[0].cardioStyle,"power");
  assert.notEqual(plan.id,"shared-plan-id");
  assert.notEqual(plan.days[0].id,"shared-day-id");
  assert.equal(plan.days[0].items[0].exercise.description,"Drive each pull with the whole body.");
  assert.match(plan.days[0].items[0].exercise.specificEquipment,/damper at 4/);
  assert.deepEqual(Array.from(plan.days[0].items[0].exercise.instructions),["Reach tall.","Drive down hard."]);
  assert.equal(library.length,1);
  assert.notEqual(library[0].id,"shared-ski");
});

test("shared plan import rejects unsupported files without changing the exercise library", () => {
  const library=[{id:"existing",name:"Existing exercise"}];
  app.setData({library,plans:[],history:[],goals:[]});
  assert.throws(()=>app.importSharedPlan({format:"other",version:1,plan:{days:[]}}),/supported Rep Atlas plan/);
  assert.equal(library.length,1);
});

test("shared plan link payload round-trips through compact encoding", async () => {
  const documentData={format:"rep-atlas-plan",version:1,plan:{goal:"Hard SkiErg intervals",days:[{items:[{exercise:{name:"SkiErg"}}]}]}};
  const plan={goal:"Hard SkiErg intervals",target:"Improve endurance",split:"Cardio",days:[{name:"Intervals",weekday:"Tuesday",items:[{exercise:{id:"ski",name:"SkiErg",pattern:"conditioning",gear:"cardio",muscles:[]}}]}]};
  const url=await app.sharedPlanUrl(plan);
  const parsedUrl=new URL(url);
  const token=new URLSearchParams(parsedUrl.hash.slice(1)).get("shared-plan");
  const restored=await app.decodeSharedPlanPayload(token);
  assert.equal(parsedUrl.origin,"https://example.test");
  assert.equal(parsedUrl.pathname,"/rep-atlas-free/");
  assert.equal(restored.plan.goal,plan.goal);
  assert.match(token,/^v1\.[jg]\./);
  assert.equal(restored.format,documentData.format);
  assert.equal(restored.version,documentData.version);
  assert.equal(restored.plan.days[0].items[0].exercise.name,"SkiErg");
});

test("shared plan links are accepted only inside this app's origin and scope", () => {
  const token="v1.j.abc";
  assert.equal(app.sharedPlanTokenFromUrl(`https://example.test/rep-atlas-free/#shared-plan=${token}`),token);
  assert.equal(app.sharedPlanTokenFromUrl(`https://example.test/other/#shared-plan=${token}`),null);
  assert.equal(app.sharedPlanTokenFromUrl(`https://elsewhere.test/rep-atlas-free/#shared-plan=${token}`),null);
});

test("browser prompts distinguish iPhone Safari from an installed Home Screen app", () => {
  context.navigator.userAgent="Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)";
  assert.equal(app.isIOSBrowser(),true);
  assert.equal(app.isStandaloneAppContext(),false);
  context.navigator.userAgent="Mozilla/5.0 (Linux; Android 16)";
  context.window.matchMedia=()=>({matches:true});
  assert.equal(app.isIOSBrowser(),false);
  assert.equal(app.isStandaloneAppContext(),true);
  context.window.matchMedia=()=>({matches:false});
  context.navigator.userAgent="";
});

test("shared link opens as an editable draft and only adds it when saved", () => {
  const library=[];
  app.setData({library,plans:[],history:[],goals:[]});
  const shared={format:"rep-atlas-plan",version:1,plan:{goal:"Shared upper day",target:"Build muscle",split:"Full body",days:[{name:"Upper",weekday:"Tuesday",items:[{
    sets:3,reps:8,exercise:{id:"shared-press",name:"Shared press",pattern:"push",gear:"dumbbells",muscles:["chest"],primaryMuscles:["chest"],secondaryMuscles:[],instructions:["Press with control."]}
  }]}]}};
  const draft=app.stageSharedPlan(shared);
  draft.days[0].items[0].sets=5;
  assert.equal(app.getSharedDraft(),draft);
  assert.equal(library.length,0);
  assert.equal(app.getData().plans.length,0);
  const saved=app.saveSharedPlanDraft();
  assert.equal(saved.days[0].items[0].sets,5);
  assert.equal(library.length,1);
  assert.equal(app.getData().plans.length,1);
  assert.equal(library[0].name,"Shared press");
  assert.equal(app.getSharedDraft(),null);
});
