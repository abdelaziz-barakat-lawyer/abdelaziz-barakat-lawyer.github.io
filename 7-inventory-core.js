/* Estate inventory planning, not a legal validity determination.
   Monetary values are integer piasters, never floats. Currency EGP only.
   Asset ownership is an exact fraction of whole asset. Value is whole-asset value.
   Allocations specify actual cash payments already made from estate cash.
   Non-cash sale/transfers and specific-asset bequests require separate reviewed settlement.
*/
const Inventory = (function(){
function gcd(a,b){while(b){const t=a%b;a=b;b=t}return a||1}
function frac(n,d){const g=gcd(n,d);return {n:n/g,d:d/g}}
function estate(input,shares){
 const h=input||{},errors=[],assets=[],ids=new Set();
 const pending=[];
 if(!h.reviewedHeirScope)pending.push('لم تحدد تأكيد مراجعة حصر الورثة والصفات والموانع. راجعها ثم ضع علامة التأكيد الأول، وإن لم تعرف فاطلب مراجعة محام.');
 if(!h.bequestScopeReviewed)pending.push('لم تحدد تأكيد مراجعة الوصايا والوصية الواجبة. راجعها أو تحقق من عدم وجودها، ثم ضع علامة التأكيد الثاني.');
 if(Array.isArray(h.assets)&&h.assets.length>100)errors.push('الحد المدعوم مائة أصل.');
 if(!Array.isArray(h.assets)||!h.assets.length)errors.push('أضف أصلا واحدا على الأقل.');
 (h.assets||[]).forEach((a,index)=>{
  if(!a.id||ids.has(a.id)||!a.label||!a.ownership||!Number.isSafeInteger(a.ownership.n)||!Number.isSafeInteger(a.ownership.d)||a.ownership.n<=0||a.ownership.d<=0||a.ownership.n>a.ownership.d||a.ownership.d>1000){errors.push('الأصل '+(index+1)+': حصة ملكية غير صحيحة. راجع البسط والمقام والوصف.');return;}
  ids.add(a.id);
  const known=a.valuePiasters!==null&&a.valuePiasters!==undefined;
  if(known&&(!Number.isSafeInteger(a.valuePiasters)||a.valuePiasters<0)){errors.push('الأصل '+(index+1)+': أدخل قيمة صحيحة غير سالبة.');return;}
  const ownership=frac(a.ownership.n,a.ownership.d);
  const v=known?a.valuePiasters*ownership.n/ownership.d:null;
  if(v!==null&&!Number.isSafeInteger(v)){errors.push('الأصل '+(index+1)+': التقييم مضروبا في حصة المتوفى ينتج كسر قرش. عدّل التقييم إلى قيمة متوافقة أو اترك القيمة فارغة إن كان الأصل غير نقدي.');return;}
  if(a.type==='cash'&&v===null){errors.push('يجب إدخال مبلغ النقد.');return;}
  assets.push({id:a.id,label:a.label,type:a.type,ownership,estateValuePiasters:v,remainingPiasters:v,indivisible:a.type!=='cash'});
 });
 const stages=['funeral','debts','bequest'];
 let totalObligations=0,totalPaid=0;
 stages.forEach(stage=>{
  const stageName={funeral:'مصاريف التجهيز',debts:'الديون',bequest:'الوصية'}[stage];const c=(h.obligations||{})[stage];
  if(!c||!Number.isSafeInteger(c.amountPiasters)||c.amountPiasters<0){errors.push(stageName+': اكتب المبلغ أو صفرا عند عدمه.');return;}
  totalObligations+=c.amountPiasters;
  let paid=0;
  (c.payments||[]).forEach(p=>{
   const a=assets.find(x=>x.id===p.assetId);
   if(!a||a.type!=='cash'||!Number.isSafeInteger(p.amountPiasters)||p.amountPiasters<0){errors.push(stageName+': مصدر السداد غير صحيح. أضف أصلا نقديا وحدده، أو أدخل الموجودات المتبقية بعد تسوية موثقة خارج الحاسبة.');return;}
   if(p.amountPiasters>a.remainingPiasters){errors.push(stageName+': المبلغ المطلوب أكبر من المتبقي في '+a.label+'. راجع المبلغ والنقد بعد البنود السابقة. إذا لم يكفِ النقد، يلزم تسوية موثقة أولا ولا توجد قسمة جاهزة.');return;}
   a.remainingPiasters-=p.amountPiasters;paid+=p.amountPiasters;
  });
  totalPaid+=paid;
  if(paid>c.amountPiasters)errors.push('المسدد يتجاوز الالتزام المسجل.');
  if(paid<c.amountPiasters)pending.push('لم تتم تسوية '+({funeral:'مصاريف التجهيز',debts:'الديون',bequest:'الوصايا'}[stage])+' كاملة. أضف نقدا وحدد مصدر السداد في خانة هذا البند، أو أدخل صفرا إن لم يوجد الالتزام فعلا. لا تُظهر الحاسبة قسمة قبل التسوية.');
  if(stage==='bequest'&&c.amountPiasters>0&&!c.validityReviewed)pending.push('نفاذ الوصية وحدودها وموافقة من يلزم لم تتم مراجعته.');
 });
 if(!Number.isSafeInteger(totalObligations)||!Number.isSafeInteger(totalPaid))errors.push('المبالغ تتجاوز النطاق العددي المدعوم.');
 const allValued=assets.every(a=>a.estateValuePiasters!==null);
 const gross=allValued?assets.reduce((sum,a)=>sum+a.estateValuePiasters,0):null;
 const net=gross===null?null:gross-totalObligations;
 if(net!==null&&net<0)pending.push('الالتزامات تتجاوز قيمة الموجودات. لا توجد قسمة جاهزة.');
 const result={ok:errors.length===0&&pending.length===0,errors,pending,assets,grossPiasters:gross,netPiasters:net,totalObligationsPiasters:totalObligations};
 if(!result.ok||!Array.isArray(shares))return result;
 let sum=0;
 shares.forEach(s=>{if(!s.total||!Number.isSafeInteger(s.total.n)||!Number.isSafeInteger(s.total.d)||s.total.n<0||s.total.d<=0)errors.push('نصيب غير صحيح.');else sum+=s.total.n/s.total.d});
 if(Math.abs(sum-1)>1e-12)errors.push('الأنصبة غير مكتملة.');
 if(errors.length){result.ok=false;return result;}
 result.distribution=assets.map(a=>({id:a.id,label:a.label,ownershipBasis:'حصة ملكية شائعة، لا تقسيم مادي للأصل',rows:shares.map(s=>{
  if(!Number.isSafeInteger(s.total.n*a.ownership.n)||!Number.isSafeInteger(s.total.d*a.ownership.d)||a.remainingPiasters!==null&&!Number.isSafeInteger(a.remainingPiasters*s.total.n)){throw Error('الدقة العددية المطلوبة تتجاوز نطاق هذه الحاسبة.');}
  const wholeFraction=frac(s.total.n*a.ownership.n,s.total.d*a.ownership.d);
  const value=a.remainingPiasters===null?null:frac(a.remainingPiasters*s.total.n,s.total.d);
  return {key:s.key,label:s.label,estateFraction:s.total,wholeAssetFraction:a.type==='cash'?null:wholeFraction,valuePiastersExact:value};
 })}));
 return result;
}
const api={estate};return api;
})();
export default Inventory;
