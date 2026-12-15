import {analyticsRange} from "./analytics-rules.js";
export const acquisitionStatuses=["pending","settled","declined"];
export function acquisitionFilters(query){
 const status=query.get("status")||"all";
 if(status!=="all"&&!acquisitionStatuses.includes(status))throw Error("Choose a valid enquiry status.");
 const dates=new URLSearchParams();
 if(query.get("start"))dates.set("start",query.get("start"));
 if(query.get("end"))dates.set("end",query.get("end"));
 if(!dates.has("start")&&!dates.has("end"))dates.set("range","all");
 else if(!dates.has("start"))dates.set("start","1970-01-01");
 const {match}=analyticsRange(dates);
 return {...match,...(status==="all"?{}:{status:status==="pending"?{$in:["pending",null,""]}:status})};
}
