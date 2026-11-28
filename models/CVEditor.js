import mongoose from "mongoose";
const schema=new mongoose.Schema({_id:{type:String,default:"draft"},content:{type:mongoose.Schema.Types.Mixed,required:true}},{timestamps:true});
export default mongoose.models.CVEditor||mongoose.model("CVEditor",schema);
