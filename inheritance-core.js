/* Egyptian inheritance (Law 77/1943) calculator core. Exact fractions, no rounding until display. */
const Inheritance = (function(){
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){var t=a%b;a=b;b=t}return a||1}
function F(n,d){d=d===undefined?1:d;var g=gcd(n,d);if(d<0){n=-n;d=-d}return{n:n/g,d:d/g}}
function add(a,b){return F(a.n*b.d+b.n*a.d,a.d*b.d)}
function sub(a,b){return F(a.n*b.d-b.n*a.d,a.d*b.d)}
function mul(a,b){return F(a.n*b.n,a.d*b.d)}
function div(a,b){return F(a.n*b.d,a.d*b.n)}
function cmp(a,b){return a.n*b.d-b.n*a.d}
function isZero(a){return a.n===0}
var ZERO=F(0),ONE=F(1);

function compute(h){
  var out={ok:true,rows:[],notes:[],flags:[]};
  var male=h.deceased==='m';
  var husband=male?0:(h.husband?1:0), wives=male?(h.wives|0):0;
  var father=h.father?1:0, mother=h.mother?1:0;
  var sons=h.sons|0, daughters=h.daughters|0, brothers=h.brothers|0, sisters=h.sisters|0;
  var mb=h.maternalBrothers|0, ms=h.maternalSisters|0;
  var pb=h.paternalBrothers|0, ps=h.paternalSisters|0;
  var newCounts=[wives,sons,daughters,brothers,sisters,mb,ms,pb,ps];
  if(newCounts.some(function(v){return v<0||v>1000})){out.ok=false;out.flags.push('أعداد الورثة غير صحيحة.');return out}
  var spouse=husband+wives;
  if(wives>4){out.ok=false;out.flags.push('الحد الأقصى للزوجات أربع.');return out}
  if(!(husband||wives||father||mother||sons||daughters||brothers||sisters||mb||ms||pb||ps)){out.ok=false;out.flags.push('اختر وارثا واحدا على الأقل.');return out}
  var desc=sons+daughters>0, sibs=brothers+sisters+pb+ps+mb+ms;
  var rows=[];
  function row(key,label,count,basis){var r={key:key,label:label,count:count,fard:ZERO,asaba:ZERO,radd:ZERO,total:ZERO,basis:basis||[],notes:[]};rows.push(r);return r}
  var R={};
  var spouseShare=ZERO;
  if(husband){R.husband=row('husband','الزوج',1,['م11']);R.husband.fard=desc?F(1,4):F(1,2);spouseShare=R.husband.fard}
  if(wives){R.wives=row('wives',wives>1?'الزوجات':'الزوجة',wives,['م11']);R.wives.fard=desc?F(1,8):F(1,4);spouseShare=R.wives.fard}
  if(mother){
    R.mother=row('mother','الأم',1,['م14']);
    if(desc||sibs>=2){R.mother.fard=F(1,6)}
    else if(father&&spouse&&sibs===0){R.mother.fard=div(sub(ONE,spouseShare),F(3));R.mother.notes.push('ثلث الباقي بعد فرض الزوج/الزوجة (م14)')}
    else if(father&&spouse&&sibs===1){out.ok=false;out.flags.push('وجود أخ أو أخت واحد مع الأب والأم وأحد الزوجين: نص م14 يشترط "الأب فقط" والحالة تحتاج مراجعة قانونية، لذلك لا تحسبها الحاسبة.');return out}
    else R.mother.fard=F(1,3);
  }
  if(father){R.father=row('father','الأب',1,['م9']);if(desc){R.father.fard=F(1,6)}}
  if(daughters){
    R.daughters=row('daughters',daughters>1?'البنات':'البنت',daughters,['م12']);
    if(!sons){R.daughters.fard=daughters===1?F(1,2):F(2,3)}
  }
  if(sons)R.sons=row('sons',sons>1?'الأبناء':'الابن',sons,['م16','م17']);
  var blocked=sons>0||father>0;
  if(sisters){
    R.sisters=row('sisters',sisters>1?'الأخوات الشقيقات':'الأخت الشقيقة',sisters,['م13']);
    if(blocked){R.sisters.notes.push(sons?'محجوبة بالابن (م28)':'محجوبة بالأب (م28)')}
    else if(!brothers&&!daughters){R.sisters.fard=sisters===1?F(1,2):F(2,3)}
  }
  if(brothers){
    R.brothers=row('brothers',brothers>1?'الإخوة الأشقاء':'الأخ الشقيق',brothers,['م17']);
    if(blocked){R.brothers.notes.push(sons?'محجوب بالابن (م17)':'محجوب بالأب (م17)')}
  }
  var maternalBlocked=father||desc;
  if(mb||ms){
    var maternalF=mb+ms===1?F(1,6):F(1,3);
    if(mb){R.maternalBrothers=row('maternalBrothers',mb>1?'الإخوة لأم':'الأخ لأم',mb,['م10','م26']);if(maternalBlocked)R.maternalBrothers.notes.push('محجوب بوارث مقدم');else R.maternalBrothers.fard=mul(maternalF,F(mb,mb+ms))}
    if(ms){R.maternalSisters=row('maternalSisters',ms>1?'الأخوات لأم':'الأخت لأم',ms,['م10','م26']);if(maternalBlocked)R.maternalSisters.notes.push('محجوبة بوارث مقدم');else R.maternalSisters.fard=mul(maternalF,F(ms,mb+ms))}
  }
  var paternalBlocked=blocked||brothers>0||(sisters>0&&daughters>0);
  if(pb){R.paternalBrothers=row('paternalBrothers',pb>1?'الإخوة لأب':'الأخ لأب',pb,['م17','م18']);if(paternalBlocked)R.paternalBrothers.notes.push('محجوب بوارث مقدم')}
  if(ps){
    R.paternalSisters=row('paternalSisters',ps>1?'الأخوات لأب':'الأخت لأب',ps,['م13','م29']);
    if(paternalBlocked)R.paternalSisters.notes.push('محجوبة بوارث مقدم');
    else if(!pb&&!daughters){
      if(!sisters)R.paternalSisters.fard=ps===1?F(1,2):F(2,3);
      else if(sisters===1)R.paternalSisters.fard=F(1,6);
      else R.paternalSisters.notes.push('محجوبة بالشقيقتين فأكثر بلا أخ لأب');
    }
  }
  // fard total, awl
  var sum=ZERO;rows.forEach(function(r){sum=add(sum,r.fard)});
  // Shared one-third case under article 10: equal per person, including full sisters.
  if(!maternalBlocked&&mb+ms>=2&&brothers>0&&!blocked&&cmp(sum,ONE)>=0){
    var shared=F(1,3), count=mb+ms+brothers+sisters;
    ['maternalBrothers','maternalSisters','brothers','sisters'].forEach(function(k){if(R[k]){R[k].fard=mul(shared,F(R[k].count,count));R[k].basis.push('م10');R[k].notes.push('المشاركة في الثلث بالتساوي بين الذكور والإناث')}});
    sum=ZERO;rows.forEach(function(r){sum=add(sum,r.fard)});
  }
  var awl=cmp(sum,ONE)>0;
  if(awl){rows.forEach(function(r){r.fard=div(r.fard,sum)});out.notes.push('زادت الفروض على التركة فخُفضت أنصبة أصحاب الفروض بنسبة فروضهم (م15).');sum=ONE}
  var resid=sub(ONE,sum);
  // asaba
  var heirs=null,units=0;
  if(sons>0){heirs=[['sons',sons*2],['daughters',daughters]];if(father)R.father.basis.push('م21')}
  else if(father){heirs=[['father',1]];R.father.basis.push(desc?'م21':'م17')}
  else if(brothers>0&&!blocked){heirs=[['brothers',brothers*2],['sisters',sisters]];R.brothers.basis.push('م19')}
  else if(sisters>0&&daughters>0&&!blocked){heirs=[['sisters',sisters]];R.sisters.basis.push('م20')}
  else if(pb>0&&!paternalBlocked){heirs=[['paternalBrothers',pb*2],['paternalSisters',ps]];R.paternalBrothers.basis.push('م19');if(ps)R.paternalSisters.basis.push('م19')}
  else if(ps>0&&daughters>0&&!paternalBlocked){heirs=[['paternalSisters',ps]];R.paternalSisters.basis.push('م20')}
  if(sons>0&&daughters>0)R.daughters.basis.push('م19');
  var hasAsaba=!!heirs;
  if(hasAsaba){
    if(!isZero(resid)){
      var u=0;heirs.forEach(function(x){u+=x[1]});
      heirs.forEach(function(x){if(R[x[0]]&&x[1])R[x[0]].asaba=mul(resid,F(x[1],u))});
    }
  } else if(!isZero(resid)){
    var holders=rows.filter(function(r){return !isZero(r.fard)&&r.key!=='husband'&&r.key!=='wives'});
    if(holders.length){
      var s2=ZERO;holders.forEach(function(r){s2=add(s2,r.fard)});
      holders.forEach(function(r){r.radd=mul(resid,div(r.fard,s2));r.basis.push('م30')});
      out.notes.push('لم يوجد وارث يأخذ الباقي بعد الفروض، فرُدّ الباقي على أصحاب الفروض غير الزوجين بنسبة فروضهم (م30).');
    } else {
      var sp=rows.filter(function(r){return r.key==='husband'||r.key==='wives'})[0];
      sp.radd=resid;sp.basis.push('م30');
      out.notes.push('لا يوجد غير الزوج/الزوجة داخل هذه الحاسبة: يُرد الباقي إليه (م30) بعد مراجعة عدم وجود وارث آخر.');
    }
  }
  rows.forEach(function(r){r.total=add(add(r.fard,r.asaba),r.radd);r.per=r.count>1?div(r.total,F(r.count)):r.total});
  // unequal per-person for mixed asaba
  if(R.sons&&R.daughters&&R.sons.count&&R.daughters.count){
    var u2=R.sons.count*2+R.daughters.count;
    R.sons.per=div(mul(R.sons.total,F(1)),F(R.sons.count));R.daughters.per=div(R.daughters.total,F(R.daughters.count));
  }
  if(R.brothers&&R.sisters&&!blocked&&R.brothers.count&&R.sisters.count){
    R.brothers.per=div(R.brothers.total,F(R.brothers.count));R.sisters.per=div(R.sisters.total,F(R.sisters.count));
  }
  var tot=ZERO;rows.forEach(function(r){tot=add(tot,r.total)});
  out.check=(cmp(tot,ONE)===0);
  out.rows=rows;
  return out;
}
var api={compute:compute,F:F};
return api;
})();
export default Inheritance;
