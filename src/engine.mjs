// Small, deterministic teaching models. Not production application backends.
export function solveSeating(counts, rows=4, cols=4) {
  if(!Array.isArray(counts)||counts.length!==3||counts.some(n=>!Number.isInteger(n)||n<0)||!Number.isInteger(rows)||!Number.isInteger(cols)||rows<1||cols<1||rows*cols>16||counts.reduce((a,b)=>a+b,0)>rows*cols) throw new RangeError('Invalid seating configuration');
  const remaining=[...counts], seats=Array(rows*cols).fill(-1);
  let visits=0;
  function visit(i) {
    visits++;
    if(remaining.every(n=>n===0))return true;
    if(i===seats.length||remaining.reduce((a,b)=>a+b,0)>seats.length-i)return false;
    const order=[0,1,2].sort((a,b)=>remaining[b]-remaining[a]);
    for(const branch of order) {
      if(!remaining[branch]||(i%cols!==0&&seats[i-1]===branch)||(i>=cols&&seats[i-cols]===branch))continue;
      seats[i]=branch;remaining[branch]--;
      if(visit(i+1))return true;
      remaining[branch]++;seats[i]=-1;
    }
    return visit(i+1);
  }
  const ok=visit(0);
  return {ok,seats:ok?seats:Array(rows*cols).fill(-1),visits};
}
export function bookingModel(order=['Patient A','Patient B'], guarded=true) {
  const events=order.map(patient=>({patient,action:'Read slot: available'}));
  let owner=null;
  for(const patient of order){
    if(guarded&&owner!==null)events.push({patient,action:'409 conflict — slot already reserved'});
    else {owner=patient;events.push({patient,action:'201 created — booking accepted'});}
  }
  return {events,owner,accepted:events.filter(e=>e.action.startsWith('201')).length};
}
export const sampleActual=[180,196,220,213,245,273,255,230];
export const sampleForecast=[165,210,211,235,260,250,270,242];
export function forecastMetrics(actual,forecast){
  if(!actual.length||actual.length!==forecast.length||[...actual,...forecast].some(n=>!Number.isFinite(n)))throw new RangeError('Invalid forecast data');
  const errors=forecast.map((v,i)=>v-actual[i]);
  return {errors,mae:errors.reduce((s,e)=>s+Math.abs(e),0)/errors.length,rmse:Math.sqrt(errors.reduce((s,e)=>s+e*e,0)/errors.length)};
}
