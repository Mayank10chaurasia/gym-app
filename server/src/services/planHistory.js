let __ihExport;
// Preserve the last available plan version on legacy assignments before an edit or removal.
// New assignments capture the exact version at assignment time.
const snapshot = plan => {const value = plan.toObject ? plan.toObject() : plan; return JSON.parse(JSON.stringify(value));};
async function preserve(Assignment,ref,plan){
 if(!plan)return;
 await Assignment.updateMany({[ref]:plan._id,$or:[{planSnapshot:{$exists:false}},{planSnapshot:null}]},{$set:{planSnapshot:snapshot(plan),snapshotOrigin:"LEGACY_LAST_AVAILABLE"}});
}
function historyView(row,ref){
 const historical=row.status!=='ACTIVE';
 const plan=historical?(row.planSnapshot||row[ref]):(row[ref]||row.planSnapshot);
 return {...row,[ref]:plan||null,legacySnapshot:historical&&(!row.planSnapshot||row.snapshotOrigin==="LEGACY_LAST_AVAILABLE")};
}
__ihExport={snapshot,preserve,historyView};

export default __ihExport;
export { __ihExport as "module.exports" };
