import test from "node:test";
import assert from "node:assert/strict";
import {acquisitionFilters} from "../lib/acquisition-filters.js";
test("all enquiries remain available without date or status restrictions",()=>{assert.deepEqual(acquisitionFilters(new URLSearchParams()),{});assert.deepEqual(acquisitionFilters(new URLSearchParams({status:"all"})),{})});
test("status filters cover existing states and preserve pending legacy records",()=>{
 assert.deepEqual(acquisitionFilters(new URLSearchParams({status:"pending"})),{status:{$in:["pending",null,""]}});
 for(const status of ["settled","declined"])assert.deepEqual(acquisitionFilters(new URLSearchParams({status})),{status});
 assert.throws(()=>acquisitionFilters(new URLSearchParams({status:"invalid"})));
});
test("dates cover inclusive Lagos days and can be combined with a status",()=>{
 const filter=acquisitionFilters(new URLSearchParams({start:"2026-12-14",end:"2026-12-14",status:"settled"}));
 assert.equal(filter.createdAt.$gte.toISOString(),"2026-12-13T23:00:00.000Z");assert.equal(filter.createdAt.$lt.toISOString(),"2026-12-14T23:00:00.000Z");assert.equal(filter.status,"settled");
 assert.equal(acquisitionFilters(new URLSearchParams({end:"2025-09-13"})).createdAt.$gte.toISOString(),"1969-12-31T23:00:00.000Z");
 for(const params of [{start:"bad"},{end:"2026-02-30"},{start:"2026-12-15",end:"2026-12-14"}])assert.throws(()=>acquisitionFilters(new URLSearchParams(params)));
});
