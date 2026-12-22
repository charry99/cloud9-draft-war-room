import {chromium} from 'playwright-core'; import fs from 'fs'; import os from 'os';
const exe=fs.readdirSync(os.homedir()+'/.cache/ms-playwright').filter(x=>x.startsWith('chromium-')).map(x=>`${os.homedir()}/.cache/ms-playwright/${x}/chrome-linux64/chrome`).find(x=>fs.existsSync(x));
const b=await chromium.launch({executablePath:exe,args:['--no-sandbox']});
let fails=[];
for(const [name,w,h] of [['desktop',1440,1000],['mobile',390,844]]){
 const pg=await b.newPage({viewport:{width:w,height:h}}); let errors=[];
 pg.on('console',m=>{if(m.type()==='error')errors.push(m.text())}); pg.on('pageerror',e=>errors.push(e.message));
 await pg.goto('file://'+os.homedir()+'/workspace/cloud9-draft-war-room/public/index.html');
 const assert=(c,m)=>{if(!c)fails.push(name+': '+m)};
 assert((await pg.innerText('body')).includes('SYNTHETIC DEMO DATA'),'label');
 await pg.click('#demo'); assert((await pg.innerText('#blue')).includes('Astra Vale'),'demo blue');
 assert((await pg.innerText('#blueBans')).includes('Cinder'),'bans');
 await pg.selectOption('#preset','late');
 await pg.click('#simulate'); let sim=await pg.innerText('#simResult'); assert(sim.includes('Swap')&&sim.includes('%'),'sim '+sim);
 await pg.fill('#search','Mira'); assert((await pg.innerText('#pool')).includes('Mira Frost'),'search');
 await pg.fill('#search','zzzz'); assert((await pg.innerText('#pool')).trim()==='','empty search edge');
 await pg.fill('#search',''); await pg.selectOption('#role','Mid'); assert((await pg.innerText('#pool')).toLowerCase().includes('mid'),'role filter');
 await pg.click('#undo'); await pg.click('#reset'); assert((await pg.innerText('#prob'))==='50.0','reset prob');
 // pick flow
 await pg.selectOption('#role',''); await pg.locator('.champ:not([disabled])').first().click();
 assert(!(await pg.innerText('#blue')).includes('No picks'),'pick flow');
 let overflow=await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
 assert(!overflow,'overflow'); assert(errors.length===0,'console '+errors.join(';'));
 await pg.click('#demo'); await pg.screenshot({path:os.homedir()+`/workspace/cloud9-draft-war-room/tests/${name}.png`,fullPage:true});
 console.log(name,'prob',await pg.innerText('#prob'),'sim',sim.slice(0,100),'overflow',overflow,'errors',errors);
 await pg.close();
}
await b.close();
if(fails.length){console.error('FAIL',fails);process.exit(1)} console.log('ALL PASS');
