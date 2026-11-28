import mongoose from "mongoose";
let __ihExport;

const nutrient = () => ({type:Number,min:0,validate:{validator:v=>v==null||Number.isFinite(v),message:"Invalid nutrient value"}});
const customFieldSchema=new mongoose.Schema({name:{type:String,required:true,trim:true,maxlength:100},unit:{type:String,trim:true,maxlength:30},type:{type:String,enum:['number','text'],required:true},value:{type:mongoose.Schema.Types.Mixed,validate:{validator:function(v){return v==null||(this.type==='number'?typeof v==='number'&&Number.isFinite(v)&&v>=0:typeof v==='string'&&v.length<=1000)},message:'Invalid custom nutrient value'}}},{_id:false});
const customFields={type:[customFieldSchema],default:undefined,validate:{validator:v=>!v||new Set(v.map(f=>f.name.trim().toLowerCase())).size===v.length,message:'Duplicate nutrient fields'}};
const mealItemSchema = new mongoose.Schema({name:{type:String,required:true},quantity:String,nutritionDetails:String});
const mealSchema = new mongoose.Schema({name:{type:String,required:true},time:String,customFields,hiddenFields:[String],foodItems:[mealItemSchema],instructions:String,nutrientType:String,protein:nutrient(),carbs:nutrient(),fat:nutrient(),fiber:nutrient(),sugar:nutrient(),calories:{type:Number,min:0,validate:{validator:v=>v==null||Number.isFinite(v),message:'Invalid calories'}}});
const dietPlanSchema = new mongoose.Schema({name:{type:String,required:true},description:String,goal:String,dailyNutritionTargets:String,nutritionTargets:{customFields,hiddenFields:[String],minCalories:nutrient(),maxCalories:nutrient(),minProtein:nutrient(),maxProtein:nutrient(),carbs:nutrient(),fat:nutrient(),fiber:nutrient(),water:nutrient()},meals:[mealSchema],createdBy:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}},{timestamps:true});
__ihExport=mongoose.model('DietPlan',dietPlanSchema);

export default __ihExport;
export { __ihExport as "module.exports" };
