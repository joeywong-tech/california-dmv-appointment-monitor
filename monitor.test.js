/* Offline integration fixtures. No DMV requests or real identity information. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const policySource = fs.readFileSync(path.join(__dirname, 'policy.js'), 'utf8');
const monitorSource = fs.readFileSync(path.join(__dirname, 'monitor.js'), 'utf8');

function fixture(options = {}) {
  let tick = 0;
  const tasks = new Map();
  const events = [];
  const elements = Object.fromEntries(['status','office','from','through','start','stop','test-sound']
    .map(id => ['#'+id, {value:'', textContent:'', disabled:false}]));
  const presets = [7,14,30].map(days => ({dataset:{days:String(days)}}));
  const root = {innerHTML:'', querySelector:id=>elements[id], querySelectorAll:()=>presets};
  const loc = {pathname:options.path || '/portal/appointments/select-date', origin:'https://www.dmv.ca.gov'};
  const visible = text => ({textContent:text, childElementCount:0, getClientRects:()=>[{}]});
  const headings = [visible(options.office || 'San Francisco'), visible(options.service || 'Behind-the-Wheel Drive Test')];
  const button = (label, disabled=false) => ({...visible(label), disabled, innerText:label,
    getAttribute:name=>name==='aria-label'?label:(name==='aria-disabled' && options.ariaDisabled?'true':null), click:()=>events.push('date:'+label)});
  let dates = (options.labels || ['December 1, 2026 Nearby Office Times']).map(label=>button(label, options.disabled));
  const months = (options.months || [options.month || 'DECEMBER 2026']).map(visible);
  const calendar = {querySelectorAll:selector=>selector==='*'?months:dates};
  const document = {
    title:'DMV fixture', body:{},
    createElement:()=>({attachShadow:()=>root}), documentElement:{appendChild(){}},
    querySelector:selector=>selector==='section.appointments__date'?calendar:null,
    querySelectorAll:selector=>selector==='h2'?headings:selector==='a'?(options.noEdit?[]:[edit]):selector==='button.btn--select-loc'?offices:[]
  };
  const offices = (options.officeCards || ['San Francisco']).map(name=>{
    const select = {...visible('Select'),disabled:false,click(){
      events.push('office:'+name);loc.pathname='/portal/appointments/select-date';
      dates=[button(options.afterRefresh || 'December 1, 2026 Open Times')];
    }};
    select.parentElement = {parentElement:document.body,querySelectorAll:selector=>selector==='button.btn--select-loc'?[select]:[visible(name)]};
    return select;
  });
  const edit = {...visible('Edit Location'),origin:loc.origin,pathname:'/portal/appointments/select-location',click(){events.push('edit');loc.pathname=this.pathname;}};
  class FakeDate extends Date { constructor(...args){super(...(args.length?args:['2026-11-30T20:00:00Z']));} static now(){return +new Date('2026-11-30T20:00:00Z')+tick;} }
  class Audio {
    constructor(){this.state='suspended';this.currentTime=0;this.destination={};}
    async resume(){this.state='running';}
    createOscillator(){return {frequency:{},connect(){return this;},start(){events.push('tone');},stop(){}};}
    createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){return this;}};}
  }
  const context = vm.createContext({document,location:loc,Date:FakeDate,Intl,console,AudioContext:Audio,
    alert:message=>events.push('alert:'+message),
    setTimeout:(fn,delay)=>{const id=Symbol();tasks.set(id,{fn,delay});return id;},clearTimeout:id=>tasks.delete(id)});
  vm.runInContext(policySource, context);
  vm.runInContext(monitorSource, context);
  function start(office='San Francisco', from='2026-12-01', through=from) {
    elements['#office'].value=office;elements['#office'].oninput();
    elements['#from'].value=from;elements['#through'].value=through;elements['#through'].onchange();
    elements['#start'].onclick();
  }
  function advance(delay){tick+=delay;for(const [id,task] of [...tasks])if(task.delay<=delay){tasks.delete(id);task.fn();}}
  return {elements,presets,root,start,advance,events,tasks,document,headings,loc};
}

module.exports = (async () => {
  let count = 0;
  const passed = [];
  async function test(name, run) {await run();console.log('PASS '+name);passed.push(name);count++;}
  await test('first panel explains official DMV identity entry without identity inputs',()=>{
    const f=fixture();assert.match(f.root.innerHTML,/driver’s license \/ Permit number and date of birth/);
    assert.match(f.root.innerHTML,/only in the official DMV form/);
    assert.equal((f.root.innerHTML.match(/<input/g)||[]).length,3);
    assert.ok(f.root.innerHTML.indexOf('Before you start')<f.root.innerHTML.indexOf('1. Choose'));
  });
  await test('requires an office and supports quick date ranges',()=>{
    const f=fixture();assert.equal(f.elements['#start'].disabled,true);
    f.elements['#office'].value='Oakland';f.elements['#office'].oninput();
    assert.equal(f.elements['#start'].disabled,false);f.presets[2].onclick();
    assert.equal(f.elements['#through'].value,'2026-12-29');
  });
  await test('identity page cannot start monitoring',()=>{
    const f=fixture({path:'/portal/appointments/select-appointment-type'});f.start();
    assert.match(f.elements['#status'].textContent,/official DMV form/);assert.equal(f.tasks.size,0);
  });
  await test('matching office and date trigger date selection, sound, and alert',async()=>{
    const f=fixture({labels:['December 1, 2026 Open Times']});f.start();await Promise.resolve();
    assert.equal(f.document.title,'DMV SLOT FOUND — San Francisco');
    assert.equal(f.events.filter(e=>e.startsWith('date:')).length,1);
    assert.ok(f.events.includes('tone'));f.advance(1500);assert.ok(f.events.some(e=>e.startsWith('alert:')));
  });
  await test('nearby-office dates never trigger an availability alert',()=>{
    const f=fixture();f.start();assert.match(f.elements['#status'].textContent,/Next check in 120/);
    assert.equal(f.events.length,0);
  });
  await test('120-second refresh reselects the exact requested office and detects opening',()=>{
    const f=fixture({officeCards:['South San Francisco','San Francisco']});f.start();f.advance(120000);
    assert.deepEqual(f.events.filter(e=>e==='edit'||e.startsWith('office:')),['edit','office:San Francisco']);
    assert.match(f.document.title,/SLOT FOUND/);
  });
  await test('similar office names cannot match',()=>{
    const f=fixture({office:'South San Francisco',labels:['December 1, 2026 Open Times']});f.start();
    assert.match(f.elements['#status'].textContent,/wrong-page/);assert.equal(f.events.length,0);
  });
  await test('other service cannot match',()=>{
    const f=fixture({service:'Registration',labels:['December 1, 2026 Open Times']});f.start();
    assert.match(f.elements['#status'].textContent,/wrong-page/);assert.equal(f.events.length,0);
  });
  await test('out-of-range opening cannot trigger an alert',()=>{
    const f=fixture({labels:['December 2, 2026 Open Times']});f.start();
    assert.match(f.elements['#status'].textContent,/does not show all/);assert.equal(f.events.length,0);
  });
  await test('short calendar labels expand using the visible month',()=>{
    const f=fixture({labels:['1 Open Times']});f.start();assert.match(f.document.title,/SLOT FOUND/);
  });
  await test('disabled opening cannot trigger date selection or notification',()=>{
    const f=fixture({labels:['December 1, 2026 Open Times'],disabled:true});f.start();
    assert.equal(f.events.length,0);assert.match(f.elements['#status'].textContent,/Paused/);
  });
  await test('invalid and expired ranges cannot start',()=>{
    const f=fixture();f.start('Oakland','2026-12-05','2026-12-01');assert.equal(f.elements['#start'].disabled,true);
    f.start('Oakland','2026-11-01','2026-11-02');assert.equal(f.elements['#start'].disabled,true);assert.equal(f.events.length,0);
  });
  await test('Stop cancels scheduled refresh',()=>{
    const f=fixture();f.start();f.elements['#stop'].onclick();f.advance(120000);assert.equal(f.events.length,0);
  });
  await test('changing preferences cancels scheduled refresh',()=>{
    const f=fixture();f.start();f.elements['#office'].value='Oakland';f.elements['#office'].oninput();
    f.advance(120000);assert.equal(f.events.length,0);
  });
  await test('Stop also cancels a delayed popup',()=>{
    const f=fixture({labels:['December 1, 2026 Open Times']});f.start();f.elements['#stop'].onclick();f.advance(1500);
    assert.equal(f.events.some(e=>e.startsWith('alert:')),false);
  });
  await test('missing refresh link pauses without retries',()=>{
    const f=fixture({noEdit:true});f.start();f.advance(120000);assert.match(f.elements['#status'].textContent,/no longer open/);
    assert.equal(f.tasks.size,0);
  });
  await test('ambiguous duplicate offices pause after timeout without selecting one',()=>{
    const f=fixture({officeCards:['San Francisco','San Francisco']});f.start();f.advance(120000);
    f.advance(15001);assert.match(f.elements['#status'].textContent,/could not uniquely identify/);
    assert.equal(f.events.some(e=>e.startsWith('office:')),false);
  });
  await test('multiple visible months cannot mislabel short dates',()=>{
    const f=fixture({months:['DECEMBER 2026','JANUARY 2027'],labels:['1 Open Times']});f.start();
    assert.equal(f.events.length,0);assert.match(f.elements['#status'].textContent,/does not show all/);
  });
  await test('switching office during a refresh interval stops without navigating',()=>{
    const f=fixture();f.start();f.headings[0].textContent='Oakland';f.advance(120000);
    assert.equal(f.events.length,0);assert.match(f.elements['#status'].textContent,/no longer open/);
  });
  await test('switching service during a refresh interval stops without navigating',()=>{
    const f=fixture();f.start();f.headings[1].textContent='Registration';f.advance(120000);
    assert.equal(f.events.length,0);assert.match(f.elements['#status'].textContent,/no longer open/);
  });
  await test('calendar paths ending with a slash can refresh',()=>{
    const f=fixture({path:'/portal/appointments/select-date/'});f.start();f.advance(120000);
    assert.ok(f.events.includes('office:San Francisco'));assert.match(f.document.title,/SLOT FOUND/);
  });
  await test('aria-disabled dates cannot cause an opening alert',()=>{
    const f=fixture({labels:['December 1, 2026 Open Times'],ariaDisabled:true});f.start();
    assert.equal(f.events.length,0);assert.match(f.elements['#status'].textContent,/Paused/);
  });
  console.log(`${count} offline integration scenarios passed`);
  return {count, passed};
})().catch(error=>{console.error(error);process.exitCode=1;throw error;});
