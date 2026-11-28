
// Neutral comparisons of measurements already recorded in the member's history.
export const measurementEntries = r => [
  ...(r.weight != null ? [{name:'Weight',unit:'kg',value:r.weight}] : []),
  ...Object.entries(r.measurements || {}).map(([name,value]) => ({
    name:name.charAt(0).toUpperCase()+name.slice(1),unit:'cm',value
  })),
  ...(r.customMeasurements || [])
].filter(x => x.value !== null && x.value !== undefined && x.value !== '' && Number.isFinite(Number(x.value)));

export const measurementKey = x => String(x.name).trim().toLowerCase()+'|'+String(x.unit || '').trim().toLowerCase();
export const recordedChange = (oldValue,newValue) => {
  if(oldValue==null || newValue==null)return null;
  return Number((Number(newValue)-Number(oldValue)).toFixed(3));
};
export const compareProgressRecords = (a,b) => new Date(a.createdAt)-new Date(b.createdAt)||String(a._id).localeCompare(String(b._id));
const personKey = (row,trainer,memberId) => trainer
  ? String(row.member?._id || (typeof row.member==='string'?row.member:'') || memberId || 'unknown:'+row._id)
  : 'self';

// Scope historical charts to this individual and the selected record's date/order.
export function historyThroughRecord(rows,record,{trainer=false,memberId=''}={}){
  const identity=personKey(record,trainer,memberId);
  return rows.filter(r=>personKey(r,trainer,memberId)===identity&&compareProgressRecords(r,record)<=0).sort(compareProgressRecords);
}
export function seriesForMetric(rows,key){
  return [...rows].sort(compareProgressRecords).flatMap(row=>{
    const entry=measurementEntries(row).find(x=>measurementKey(x)===key);
    return entry?[{id:row._id,createdAt:row.createdAt,value:Number(entry.value)}]:[];
  });
}
export function comparisonsByRecord(rows,{trainer=false,memberId=''}={}){
  const result=new Map(),previous=new Map();
  const ordered=[...rows].sort(compareProgressRecords);
  for(const row of ordered){
    // When viewing all members, never compare measurements belonging to different people.
    const person=personKey(row,trainer,memberId),prior=previous.get(person)||new Map(),current=measurementEntries(row);
    result.set(row._id,current.map(x=>{
      const old=prior.get(measurementKey(x));
      return {...x,oldValue:old?.value??null,oldDate:old?.date??null,change:recordedChange(old?.value,x.value)};
    }));
    for(const x of current)prior.set(measurementKey(x),{value:x.value,date:row.createdAt});
    previous.set(person,prior);
  }
  return result;
}
