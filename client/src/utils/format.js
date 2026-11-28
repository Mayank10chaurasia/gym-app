export const money=n=>Number(n||0).toLocaleString('en-IN',{style:'currency',currency:'INR'});
export const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10);
