import ApiError from "./ApiError.js";
let __ihExport;
// Adult reference estimates, not prescriptions or diagnostic measurements.

const round=n=>Math.round(n*10)/10;
function calculate(type,raw={}){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new ApiError(400,'Enter valid calculator inputs.');
 const input={};
 const num=(key,min,max)=>{const v=raw[key];if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)throw new ApiError(400,'Enter a valid '+key+'.');input[key]=v;return v};
 const choice=(key,items)=>{const v=raw[key];if(!items.includes(v))throw new ApiError(400,'Select a valid '+key+'.');input[key]=v;return v;};
 let results;
 switch(type){
 case 'maintenance': {
  const age=num('age',18,100),weight=num('weight',35,350),height=num('height',120,230),sex=choice('sex',['male','female']),activity=choice('activity',['sedentary','light','moderate','high','veryHigh']);
  const bmr=10*weight+6.25*height-5*age+(sex==='male'?5:-161);
  const factor={sedentary:1.2,light:1.375,moderate:1.55,high:1.725,veryHigh:1.9}[activity];
  // Maintenance only. No calorie deficit, target-weight forecasting or exercise compensation.
  const calories=Math.max(sex==='male'?1500:1200,Math.round(bmr*factor/10)*10);
  results={maintenanceKcal:calories,proteinGrams:round(calories*.2/4),carbohydrateGrams:round(calories*.5/4),fatGrams:round(calories*.3/9)};break;
 }
 case 'oneRepMax': {
  const load=num('load',.5,500),reps=num('reps',1,10);if(!Number.isInteger(reps))throw new ApiError(400,'Reps must be a whole number.');
  results={estimatedMaxKg:round(reps===1?load:load*(1+reps/30))};break;
 }
 case 'bmi': {const weight=num('weight',35,350),height=num('height',120,230);results={bmi:round(weight/(height/100)**2)};break;}
 case 'bodyFat': {
  const height=num('height',120,230),waist=num('waist',40,200),neck=num('neck',20,80),sex=choice('sex',['male','female']);
  const circumference=sex==='male'?waist-neck:waist+num('hips',50,240)-neck;
  if(circumference<=0)throw new ApiError(400,'Check your measurements.');
  const inches=x=>x/2.54;
  const value=sex==='male'?86.010*Math.log10(inches(circumference))-70.041*Math.log10(inches(height))+36.76:163.205*Math.log10(inches(circumference))-97.684*Math.log10(inches(height))-78.387;
  if(!Number.isFinite(value)||value<0||value>75)throw new ApiError(400,'Measurements are outside the estimate range.');
  results={estimatedBodyFatPercent:round(value)};break;
 }
 case 'heartRate':{
  const age=num('age',18,100),max=Math.round(208-.7*age);
  results={estimatedMaxBpm:max,lightBpm:[Math.round(max*.5),Math.round(max*.6)],moderateBpm:[Math.round(max*.6),Math.round(max*.7)],vigorousBpm:[Math.round(max*.7),Math.round(max*.85)]};break;
 }
 case 'strength': {
  const load=num('load',.5,500),weight=num('weight',35,350),exercise=choice('exercise',['squat','bench','deadlift','overheadPress']);
  results={bodyweightRatio:round(load/weight),exercise};break;
 }
 default:throw new ApiError(400,'Unknown calculator.');
 }
 return {calculator:type,inputs:input,results};
}
__ihExport={calculate};

export default __ihExport;
export { __ihExport as "module.exports" };
