import mongoose from "mongoose";
const item=new mongoose.Schema({artworkId:{type:String,required:true},originalPrice:{type:Number,min:0,default:null},salePrice:{type:Number,min:0,default:null},available:{type:Boolean,default:true}},{_id:false});
const schema=new mongoose.Schema({
  announcementEnabled:{type:Boolean,default:true},homepageEnabled:{type:Boolean,default:true},popupEnabled:{type:Boolean,default:true},navHighlightEnabled:{type:Boolean,default:true},popupIntervalHours:{type:Number,enum:[12,24],default:12},
  title:{type:String,required:true,maxLength:80},navLabel:{type:String,maxLength:32,default:""},slug:{type:String,required:true,unique:true},
  headline:String,description:String,about:String,status:{type:String,enum:["draft","active","ended"],default:"draft"},
  currency:{type:String,enum:["USD","NGN","GBP","EUR"],default:"USD"},startsAt:Date,endsAt:Date,sortOrder:{type:Number,default:0},
  shippingPolicy:{type:String,enum:["on-enquiry","worldwide","complimentary-worldwide"],default:"on-enquiry"},certificateIncluded:{type:Boolean,default:false},originalWorks:{type:Boolean,default:true},shippingNote:String,terms:String,heroArtworkId:String,items:[item],
},{timestamps:true});
schema.index({status:1,sortOrder:1});
export default mongoose.models.PromoSale||mongoose.model("PromoSale",schema);
