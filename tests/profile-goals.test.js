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
  targetFor, goalRequestsCardio, focusFor, weightGoalSummary, makePlan,
  setData(value) { data = value; }
};
`;

const inertElement = {addEventListener() {}};
const context = {
  crypto: {randomUUID},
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
