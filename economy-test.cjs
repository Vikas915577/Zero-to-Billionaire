const vm=require('vm'),assert=require('assert'),fs=require('fs');
const code=fs.readFileSync(fs.existsSync('dist/index.html')?'dist/index.html':'index.html','utf8').split('<script>')[1].split('</script>')[0];
const noop=()=>{},ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop});
let storage={};
function launch(){let els={},timers=[],env={localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v,removeItem:k=>delete storage[k]},matchMedia:()=>({matches:false}),setInterval:(fn,t)=>timers.push({fn,t}),document:{hidden:false,querySelector:()=>({getContext:()=>ctx}),querySelectorAll:()=>[],getElementById:id=>els[id]??={style:{},animate:()=>({cancel:noop}),showModal(){this.open=true},close(){this.open=false},click(){if(!this.disabled)this.onclick()}}}};vm.createContext(env);vm.runInContext(code,env);return {env,els,run:x=>vm.runInContext(x,env),timers}}
for(let p of [0,1,2]){
storage={};let a=launch();assert.equal(a.run('s.cash'),1000);a.els.sell.click();let after=a.run('s.cash');assert(after>1000);a=launch();assert.equal(a.run('s.cash'),after);a.els.price.onchange({target:{value:p}});a.run("supply(0,4)");a.run("supply(1,1)");let ticks=0,triggered=new Set();
while(!a.run('s.won')&&ticks++<6000){
let n=a.run('s.n'),stage=a.run('s.stage');
if(!a.els.expand.hidden&&!a.els.expand.disabled)a.els.expand.click();
else{
for(let [id,guard] of [['kettle','s.level<3&&s.n>5&&enough(cost())'],['hire','!s.staff&&s.n>10&&enough(650)'],['store','s.storage<3&&s.n>20&&enough(storecost())'],['market','!s.marketing&&s.n>30&&s.n%16===0&&enough(250)']]){
if(a.run(guard)){a.els.upgradeitems.onclick({target:{closest:()=>({dataset:{up:id},disabled:false})}});triggered.add(id)}}
if(a.els.sell.disabled)a.els.skip.click();else a.els.sell.click();
if(a.run('s.staff')&&ticks%3===0)a.timers.find(x=>x.t===5000).fn();
}
assert(a.run('s.cash>=0&&s.stock.every(v=>v>=0)&&totalStock()<=capacity()&&s.cash===1000+s.sales-s.spent&&s.rep>=0&&s.rep<=100'));
}
assert(a.run('s.won'));console.log('Pricing '+p+' campaign won', a.run('JSON.stringify({cash:s.cash,n:s.n,day:s.day,stage:s.stage,skipped:s.skipped})'),[...triggered]);assert(triggered.has('hire'));assert(triggered.has('store'));assert(triggered.has('kettle'));assert(triggered.has('market'))
}
