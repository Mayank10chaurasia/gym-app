let __ihExport;
const liveAccount = {deletedAt:null,active:{$ne:false},emailVerified:true,approvalStatus:'APPROVED','hold.active':{$ne:true}};
const id = value => typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);
const validPhone = value => typeof value === 'string' && /^\+?[0-9][0-9 ()-]{7,22}[0-9]$/.test(value.trim()) && value.replace(/\D/g,'').length >= 10 && value.replace(/\D/g,'').length <= 15;
__ihExport = {liveAccount,id,validPhone};

export default __ihExport;
export { __ihExport as "module.exports" };
