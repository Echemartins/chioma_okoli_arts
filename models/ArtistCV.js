import mongoose from "mongoose";
const schema=new mongoose.Schema({
  _id:{type:String,default:"current"},
  filename:{type:String,required:true,maxLength:200},
  bytes:{type:Buffer,required:true,select:false},
  size:{type:Number,required:true,min:1,max:4*1024*1024},
  checksum:{type:String,required:true},
},{timestamps:true});
export default mongoose.models.ArtistCV||mongoose.model("ArtistCV",schema);
