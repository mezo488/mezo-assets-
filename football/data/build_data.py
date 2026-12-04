import json, random
random.seed(11)
words = ["الصقور","النسور","الفهود","النمور","الذئاب","الأسود","الصواعق","النجوم","الرياح","البحور","الواحة","الشمس","القمر","الجبال","الأمواج","الكواكب","الشهب","الدلتا","الهضبة","السفينة","المنارة","الفرسان","الأبطال","الشراع","العاصفة","البركان","الصحراء","النخيل","القلعة","الشلال"]
places = ["الشمالية","الجنوبية","الشرقية","الغربية","الوسطى","العليا","الساحلية","الجديدة","القديمة","الذهبية","الزرقاء","الخضراء","الحمراء","البيضاء"]
names=set(); 
def mk():
    while True:
        n=random.choice(words)+" "+random.choice(places)
        if n not in names: names.add(n); return n
teams={}
def add(tid,name,country,strength,kit):
    teams[tid]={"id":tid,"name":name,"short":name.split()[0],"country":country,"strength":strength,"kit":kit}
palette=[("#d62d20","#ffffff","#d62d20"),("#2f5fd8","#18244f","#2f5fd8"),("#1f9d55","#ffffff","#1f9d55"),("#f5c518","#222222","#f5c518"),("#8e44ad","#ffffff","#8e44ad"),("#ff7a00","#222222","#ff7a00"),("#00a3a3","#ffffff","#00a3a3"),("#444444","#ffffff","#444444")]
def kit(i):
    s,sh,so=palette[i%len(palette)]; return {"shirt":s,"shorts":sh,"socks":so}
# fixed hero teams used by the existing scene
add("eg_001","كيرا","EG",0.82,{"shirt":"#d62d20","shorts":"#ffffff","socks":"#d62d20"})
add("eg_002","النسور","EG",0.78,{"shirt":"#2f5fd8","shorts":"#18244f","socks":"#2f5fd8"})
divs={"d1":[],"d2":[],"d3":[]}
idx=3
for d,(n,base) in {"d1":(16,0.74),"d2":(18,0.55),"d3":(18,0.38)}.items():
    for i in range(n):
        tid="eg_%03d"%idx; idx+=1
        if tid=="eg_003" and False: pass
        add(tid,mk(),"EG",round(base+random.uniform(-0.08,0.08),3),kit(idx))
        divs[d].append(tid)
divs["d1"][0:0]=["eg_001","eg_002"]; divs["d1"]=divs["d1"][:18]
from real_clubs import R
import os
REAL={}
for i,(tid,ra,re_,alt,s,sh,so) in enumerate(R):
    divs["d1"][i]=tid
    if tid not in teams: teams[tid]={"id":tid,"country":"EG","strength":round(0.84-i*0.01,3)}
    teams[tid].update({"name":alt,"short":alt.split()[0] if len(alt.split())<3 else " ".join(alt.split()[:2]),"kit":{"shirt":s,"shorts":sh,"socks":so}})
    REAL[tid]={"name":ra,"short":ra,"en":re_,"kit":{"shirt":s,"shorts":sh,"socks":so}}
os.makedirs("identity/real_names_text",exist_ok=True)
json.dump({"name":"أسماء الأندية الحقيقية (نص فقط، بدون شعارات أو صور)","language":"ar-EG","teams":REAL,"competitions":{"egypt_league":{"name":"الدوري المصري الممتاز"},"egypt_cup":{"name":"كأس مصر"},"caf_cl":{"name":"دوري أبطال أفريقيا"}},"players":{}},open("identity/real_names_text/pack.json","w"),ensure_ascii=False,indent=1)
teams_d1=set(divs["d1"])
# ids not used by d1 (dropped extras) go to d2 so every team belongs to a division
foreign=[]
for i in range(28):
    tid="af_%03d"%(i+1); add(tid,mk(),"AF",round(0.5+random.uniform(0,0.3),3),kit(i+5)); foreign.append(tid)
comps={
 "egypt_league":{"id":"egypt_league","name":"الدوري المصري","type":"league_divisions","divisions":[{"id":"egypt_league_d1","name":"الدرجة الأولى","teams":divs["d1"]},{"id":"egypt_league_d2","name":"الدرجة الثانية","teams":divs["d2"]},{"id":"egypt_league_d3","name":"الدرجة الثالثة","teams":divs["d3"]}],"promotion":3,"relegation":3,"pointsWin":3,"pointsDraw":1,"tiebreakers":["points","goalDiff","goalsFor","headToHead"]},
 "egypt_cup":{"id":"egypt_cup","name":"كأس مصر","type":"cup","teams":[t for d in divs.values() for t in d],"legs":1,"extraTime":True,"penalties":True},
 "caf_cl":{"id":"caf_cl","name":"دوري أبطال أفريقيا","type":"caf","qualifiers":{"fromEgypt":4},"foreignTeams":foreign,"groupCount":4,"groupSize":4,"advancePerGroup":2,"twoLegTies":True,"awayGoals":False,"finalSingleMatch":True,"penalties":True}
}
json.dump(teams,open("data/teams.json","w"),ensure_ascii=False,indent=1)
json.dump(comps,open("data/competitions.json","w"),ensure_ascii=False,indent=1)
print(len(teams),{k:len(v) for k,v in divs.items()})
open("data/teams.js","w").write("var KF_TEAMS="+json.dumps(teams,ensure_ascii=False)+";\nvar KF_COMPS="+json.dumps(comps,ensure_ascii=False)+";\n")
