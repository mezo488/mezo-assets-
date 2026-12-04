var K=require('../game_core.js');
var n=+process.argv[2]||6, tot={g:[0,0],s:[0,0],sv:[0,0],p:[0,0],tk:[0,0]}, evs={};
for(var i=0;i<n;i++){
  var s=new K.Sim({seed:100+i,human:null,halfLen:120,homeStr:0.8,awayStr:0.78});
  var guard=0; while(s.state!=='ended' && guard++<200000){ s.step(1/60); s.events.forEach(e=>evs[e.key]=(evs[e.key]||0)+1); s.events.length=0; }
  var G=s.G; tot.g[0]+=G.score[0];tot.g[1]+=G.score[1];tot.s[0]+=s.stats.shots[0];tot.s[1]+=s.stats.shots[1];tot.sv[0]+=s.stats.saves[0];tot.sv[1]+=s.stats.saves[1];tot.p[0]+=s.stats.passes[0];tot.p[1]+=s.stats.passes[1];tot.tk[0]+=s.stats.tackles[0];tot.tk[1]+=s.stats.tackles[1];
  console.log('match',i,G.score.join('-'),'state',s.state,'t',s.t.toFixed(0),'shots',s.stats.shots.join('/'),'passes',s.stats.passes.join('/'),'NaN?',G.players.some(p=>isNaN(p.x)||isNaN(p.z)));
}
console.log('avg per match: goals',tot.g.map(x=>(x/n).toFixed(1)),'shots',tot.s.map(x=>(x/n).toFixed(1)),'saves',tot.sv.map(x=>(x/n).toFixed(1)),'passes',tot.p.map(x=>(x/n).toFixed(0)),'tackles',tot.tk.map(x=>(x/n).toFixed(0)));
console.log(JSON.stringify(evs));
