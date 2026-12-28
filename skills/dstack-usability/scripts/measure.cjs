// Run against trusted local prototypes or a seeded test build. Offline review needs Node only.
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {createHash} = require('node:crypto');
const {isDeepStrictEqual: equal} = require('node:util');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const digest = value => hash(JSON.stringify(value));
const read = p => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const save = (p, obj) => fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n');
const check = (ok, msg) => { if (!ok) throw Error(msg); };
const label = v => typeof v === 'string' && v.trim().length > 0;
const list = v => Array.isArray(v) && v.length > 0;
const count = n => Number.isSafeInteger(n) && n >= 0;
const stages = {design:'Design', development:'Development', acceptance:'Acceptance', negative:'Negative control'};
const verdicts = {pass:'通过', fail:'失败', unverified:'未验证'};
const fieldTypes = {
  text: v => typeof v === 'string',
  pressed: v => ['true','false','mixed',null].includes(v),
  first: v => typeof v === 'boolean',
  focused: v => typeof v === 'boolean',
  actionable: v => typeof v === 'boolean',
  width: count, height: count
};
const counters = ['clicks','overflow','writes','visibleControls'];
const actionOf = step => step.click ? ['click',step.click] : step.select ? ['select',...step.select] : ['observe'];
const nameOf = (s, vp, i) => s.id + '-' + vp.join('x') + '-' + (i+1);
const judge = status => ({status, verdict:verdicts[status]});
const combine = statuses => statuses.includes('fail') ? 'fail' : statuses.includes('unverified') ? 'unverified' : 'pass';

function plan(spec, map, work) {
  check(Object.hasOwn(stages,map.stage) && label(map.target) && map.bindings &&
    Object.entries(map.bindings).every(([key,sel]) => label(key) && !key.includes('.') && label(sel)), 'Invalid stage, target or bindings');
  check(label(spec.revision) && work.revision === spec.revision, '任务引用的产品版本不一致 (revision mismatch)');
  check(list(spec.scenarios) && list(spec.viewports) && Array.isArray(work.tasks), 'Missing scenarios, viewports or tasks');
  const ids = spec.scenarios.map(s => s.id);
  check(ids.every(id => label(id) && /^[A-Za-z0-9_-]+$/.test(id)) &&
    new Set(ids.map(id => id.toLowerCase())).size === ids.length, 'Invalid or repeated scenario ID');
  check(spec.viewports.every(v => Array.isArray(v) && v.length===2 && v.every(n => count(n) && n>0)) &&
    new Set(spec.viewports.map(v => v.join('x'))).size === spec.viewports.length, 'Invalid or repeated viewport');
  for (const t of work.tasks) check(label(t.name) && list(t.ids) && t.ids.every(i=>ids.includes(i)), 'Invalid task or unknown scenario');
  const bound = ref => label(ref) && Object.hasOwn(map.bindings,ref);
  return spec.scenarios.map(s => {
    check(list(s.steps) && label(s.name) && label(s.reason), 'Incomplete scenario ' + s.id);
    const owners = work.tasks.filter(t => t.ids.includes(s.id)).map(t => t.name);
    check(owners.length || (map.stage==='design' && !work.tasks.length), 'Missing assignment for ' + s.id);
    for (const step of s.steps) {
      const select = step.select;
      check(Object.keys(step).every(k => ['click','select','expect'].includes(k)) &&
        (!('click' in step) || bound(step.click)) &&
        (!('select' in step) || (!step.click && list(select) && select.length===2 && bound(select[0]) && label(select[1]))) &&
        step.expect && Object.keys(step.expect).length, 'Missing action binding or expectations in ' + s.id);
      let present = false, absent = false;
      for (const [key,want] of Object.entries(step.expect)) {
        if (counters.includes(key)) {
          check(count(want), 'Expected a count for ' + key);
          continue;
        }
        const [ref,f,...rest] = key.split('.');
        check(!rest.length && bound(ref) && Object.hasOwn(fieldTypes,f) &&
          Array.isArray(want) && want.every(fieldTypes[f]), 'Invalid expectation ' + key);
        if (want.length) present = true;
        else absent = true;
      }
      check(!absent || present, 'Anchor an absence check with a visible state in ' + s.id);
    }
    return {...s,owners};
  });
}

// The browser records observations independently of the expected values.
function inspect(bindings) {
  const width=document.documentElement.clientWidth, height=innerHeight;
  const controls = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=tab],[role=checkbox],[role=radio]';
  const get = el => {
    const r=el.getBoundingClientRect();
    const shown=r.width>0 && r.height>0 && el.checkVisibility({opacityProperty:true,visibilityProperty:true});
    const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    const centerHit=!!hit && el.contains(hit);
    const first=shown && !scrollY && !scrollX && r.x>=0 && r.y>=0 &&
      r.right<=width+0.5 && r.bottom<=height+0.5 && centerHit;
    const actionable=first && el.matches(controls) && !el.matches(':disabled') && !el.closest('[inert],[aria-disabled=true]');
    return {tag:el.localName, id:el.id, text:(el.innerText ?? el.textContent ?? '').trim().replace(/\s+/g,' '),
      name:el.getAttribute('aria-label'), role:el.getAttribute('role'), shown, first, centerHit,
      box:[r.x,r.y,r.width,r.height], width:Math.floor(r.width), height:Math.floor(r.height),
      pressed:el.getAttribute('aria-pressed'), focused:el===document.activeElement, actionable};
  };
  const nodes=Object.fromEntries(Object.entries(bindings).map(([k,sel])=>[k,Array.from(document.querySelectorAll(sel),get)]));
  const visibleControls=Array.from(document.querySelectorAll(controls)).filter(el=>get(el).first).length;
  return {width,height,scrollY,visibleControls,overflow:Math.max(0,document.documentElement.scrollWidth-width),nodes};
}

function compare(raw,expect) {
  return Object.entries(expect).map(([key,want])=>{
    const [ref,f]=key.split('.');
    const got=f ? raw.nodes[ref].filter(n=>n.shown).map(n=>n[f]) : raw[key];
    return {key,want,got,pass:equal(got,want)};
  });
}

// Bind the original surface, assignment and stage to each observation.
const identity = r => digest([r.stage,r.at,r.artifact,r.designArtifact,r.browser,r.runnerHash,r.specHash,r.map,r.work]);
function checkBuild(map,artifact,designArtifact) {
  check(label(map.baseline) && label(map.confirmation),'缺设计报告或产品确认记录引用 (missing baseline or confirmation)');
  check(label(designArtifact) && artifact!==designArtifact,'请从实际构建重新取证，不能复用原型 (cannot reuse design artifact)');
}

function verifyPack(index,spec,{allowFailures=false}={}) {
  const r=read(index);
  check(r.specHash===digest(spec) && equal(r.spec,spec),'判据已变更 (expectations changed)');
  plan(spec,r.map,r.work);
  check(r.stage===r.map.stage && [r.at,r.browser,r.runnerHash,r.artifact].every(label) &&
    r.runId===identity(r), 'Missing or inconsistent stage and evidence identity');
  if (['development','acceptance'].includes(r.stage)) checkBuild(r.map,r.artifact,r.designArtifact);
  check(r.results.length===spec.viewports.length*spec.scenarios.length,'Missing scenarios or viewports');
  for (const s of spec.scenarios) for (const vp of spec.viewports) {
    const t=r.results.find(row=>row.id===s.id && equal(row.viewport,vp));
    check(t?.logs?.length===s.steps.length,'Incomplete evidence for '+s.id);
    let clicks=0, status='pass';
    s.steps.forEach((step,i)=>{
      const log=t.logs[i], file=nameOf(s,vp,i);
      const prefix=path.join(path.dirname(index),file);
      const raw=read(prefix+'.json');
      if (step.click) clicks++;
      check(log.file===file && log.pngHash===hash(fs.readFileSync(prefix+'.png')) &&
        log.dataHash===hash(fs.readFileSync(prefix+'.json')) && !log.problem &&
        raw.runId===r.runId && raw.file===file && label(raw.aria) && !raw.errors.length &&
        raw.clicks===clicks && raw.writes===raw.writeMethods.length && equal(raw.action,actionOf(step)) &&
        equal(log.action,raw.action) && equal([raw.width,raw.height],vp) &&
        equal(log.assertions,compare(raw,step.expect)),'证据不一致 (invalid evidence) '+file);
      if (!log.assertions.every(a=>a.pass)) status='fail';
    });
    check(t.status===status && t.verdict===verdicts[status],'Inconsistent scenario verdict for '+s.id);
  }
  const status=combine(r.results.map(t=>t.status));
  check(r.status===status && r.verdict===verdicts[status] && (allowFailures || status==='pass'),
    'Inconsistent or failing report');
  return r;
}

async function trace(browser,target,run,scenario,viewport,out) {
  const [width,height]=viewport;
  const {bindings,locale='zh-CN'}=run.map;
  const context=await browser.newContext({viewport:{width,height},locale,reducedMotion:'reduce',serviceWorkers:'block'});
  const logs=[], writes=[], errors=[];
  let clicks=0;
  try {
    const page=await context.newPage();
    page.setDefaultTimeout(3500);
    page.on('pageerror',err=>errors.push(err.message));
    page.on('request',r=>{if(!['GET','HEAD','OPTIONS'].includes(r.method())) writes.push(r.method())});
    await context.route('**/*',route=>{
      const url=new URL(route.request().url());
      const local=target.protocol==='file:' ? url.protocol==='file:' : url.origin===target.origin;
      return local ? route.continue() : route.abort();
    });
    const response=await page.goto(target.href,{waitUntil:'load'});
    check(!response || response.ok(),'Page load failed with HTTP '+response?.status());
    for (const [i,step] of scenario.steps.entries()) {
      const file=nameOf(scenario,viewport,i);
      const action=actionOf(step);
      let problem;
      try {
        if(step.click){await page.locator(bindings[step.click]).click(); clicks++}
        if(step.select) await page.locator(bindings[step.select[0]]).selectOption({label:step.select[1]});
      } catch(e){problem=e.message.split('\n')[0]}
      await page.evaluate(async()=>{await document.fonts.ready; await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
      const raw=await page.evaluate(inspect,bindings);
      raw.aria=await page.locator('body').ariaSnapshot();
      const png=await page.screenshot({path:path.join(out,file+'.png'),fullPage:true,animations:'disabled'});
      Object.assign(raw,{runId:run.runId,file,action,clicks,writes:writes.length,writeMethods:[...writes],errors:[...errors]});
      if(errors.length) problem=errors.join(' / ');
      if(!label(raw.aria) || !equal([raw.width,raw.height],viewport)) problem='Missing accessible content or unexpected viewport';
      const assertions=problem ? [] : compare(raw,step.expect);
      save(path.join(out,file+'.json'),raw);
      logs.push({file,action,assertions,problem,pngHash:hash(png),dataHash:hash(fs.readFileSync(path.join(out,file+'.json')))});
      if(problem) break;
    }
  } catch(e) {
    logs.push({problem:e.message.split('\n')[0],assertions:[]});
  } finally {await context.close()}
  const status=combine(logs.map(l=>l.problem ? 'unverified' : l.assertions.some(a=>!a.pass) ? 'fail' : 'pass'));
  return {id:scenario.id,viewport,...judge(status),logs};
}

function report(r,rows) {
  const checks=r.results.flatMap(t=>t.logs.flatMap(l=>l.assertions));
  const total=rows.reduce((n,s)=>n+s.steps.reduce((v,x)=>v+Object.keys(x.expect).length,0),0)*r.spec.viewports.length;
  const passes=r.results.filter(t=>t.status==='pass').length;
  const table = cells => '| '+cells.map(x=>String(x).replaceAll('|','\\|').replace(/\r?\n/g,' ')).join(' | ')+' |';
  const lines=['# '+stages[r.stage]+' · '+r.spec.revision+' · '+r.status,'',
    r.spec.goal,'',r.spec.source,'',
    '**'+passes+'/'+r.results.length+' scenario and viewport pairs passed.** '+checks.filter(a=>a.pass).length+'/'+total+
    ' assertions matched. '+(total-checks.length)+' were skipped.','',
    'Only this surface was measured. '+(r.work.state||''),'',
    table(['ID','Capability','Tasks',...r.spec.viewports.map(v=>v.join(' × '))]),
    '|---|---|---|'+r.spec.viewports.map(()=>'---|').join('')];
  for(const s of rows) lines.push(table([s.id,s.name,s.owners.join(', '),...r.results.filter(t=>t.id===s.id).map(t=>t.status)]));
  const observed=checks.filter(a=>a.key.endsWith('.first') && equal(a.want,[true]));
  const widths=checks.filter(a=>a.key==='overflow').map(a=>a.got);
  const paths=checks.filter(a=>a.key==='clicks').map(a=>a.got);
  lines.push('','## Observations','');
  if(observed.length) lines.push('- '+observed.filter(a=>a.pass).length+'/'+observed.length+' measured first-view checks met the bounds and center hit test.');
  if(widths.length) lines.push('- Maximum horizontal page overflow was '+Math.max(...widths)+' CSS pixels in '+widths.length+' checks.');
  if(paths.length) lines.push('- Cumulative clicks on the specified routes were '+paths.join(', ')+'.');
  lines.push('- '+rows.filter(s=>s.owners.length).length+'/'+rows.length+' scenarios had a linked task.');
  lines.push('','## Evidence scope','',
    'Browser observations alone cannot establish human comprehension or actual business side effects.',
    ...(r.spec.open||[]).map(v=>'- '+v),'',
    'Collected '+r.at+' in Chromium '+r.browser+'. [Inputs and results](./results.json)','',
    'Artifact \u0060'+r.artifact+'\u0060. Expectations \u0060'+r.specHash+'\u0060.',
    'Each row shows expectations and any observed differences. The raw records contain DOM observations and the accessibility tree.');
  for(const s of rows) {
    lines.push('','## '+s.id+' · '+s.name,'',s.reason,'',
      '| Viewport | Action | Expected | Result | Evidence |','|---|---|---|---|---|');
    for(const t of r.results.filter(t=>t.id===s.id))for(const l of t.logs) {
      const diffs=l.assertions.filter(x=>!x.pass).map(x=>x.key+' observed '+JSON.stringify(x.got));
      const links=l.file?'[Nodes](./'+l.file+'.json) · [Screenshot](./'+l.file+'.png)':'Unavailable';
      lines.push(table([t.viewport.join(' × '),l.action?.join(' ')||'load',
        l.assertions.map(x=>x.key+' '+JSON.stringify(x.want)).join('<br>'),l.problem||diffs.join('<br>')||'Matched',links]));
    }
  }
  return lines.join('\n')+'\n';
}

async function run(files, browser) {
  const [brief,adapter,tasks,out]=files;
  const spec=read(brief), map=read(adapter);
  const work=tasks==='-'?{revision:spec.revision,tasks:[],state:'No task assignments yet.'}:read(tasks);
  const rows=plan(spec,map,work);
  const local=p=>path.resolve(path.dirname(adapter),p);
  const target=/^https?:/.test(map.target)?new URL(map.target):pathToFileURL(local(map.target));
  check(target.protocol==='file:' || ['127.0.0.1','localhost','[::1]'].includes(target.hostname),'Only local test surfaces are supported');
  const artifact=target.protocol==='file:'?hash(fs.readFileSync(local(map.target))):map.buildId;
  check(label(artifact),'The local service needs a buildId');
  let designArtifact;
  if(['development','acceptance'].includes(map.stage)) {
    check(label(map.baseline) && label(map.confirmation),'缺设计报告或产品确认记录引用 (missing baseline or confirmation)');
    const baseline=verifyPack(local(map.baseline),spec);
    check(baseline.stage==='design','Expected a verified design baseline');
    designArtifact=baseline.artifact;
    checkBuild(map,artifact,designArtifact);
  }
  fs.mkdirSync(out,{recursive:true});
  check(!fs.readdirSync(out).length,'Use a new output directory to retain previous evidence');
  const result={stage:map.stage,at:new Date().toISOString(),browser:browser.version(),
    specHash:digest(spec),runnerHash:hash(fs.readFileSync(__filename)),artifact,designArtifact,spec,map,work,results:[]};
  result.runId=identity(result);
  for (const s of rows) for (const vp of spec.viewports)
    result.results.push(await trace(browser,target,result,s,vp,out));
  Object.assign(result,judge(combine(result.results.map(t=>t.status))));
  const index=path.join(out,'results.json');
  save(index,result);
  if(result.status==='pass') verifyPack(index,spec);
  fs.writeFileSync(path.join(out,'report.md'),report(result,rows));
  return result;
}

async function launch() {
  const {createRequire}=require('node:module');
  const project=createRequire(path.join(process.cwd(),'package.json'));
  for (const resolver of [project,require]) for (const name of ['playwright','playwright-core']) {
    let modulePath;
    try {modulePath=resolver.resolve(name)} catch(e){if(e.code==='MODULE_NOT_FOUND') continue; throw e}
    const {chromium}=require(modulePath);
    const channel=process.env.BROWSER_CHANNEL || (fs.existsSync(chromium.executablePath())?'chromium':'chrome');
    return chromium.launch({channel,headless:true,chromiumSandbox:true});
  }
  throw Error('Install playwright or playwright-core in the project, then run from its directory.');
}

module.exports={run,launch,plan,verifyPack};
if(require.main===module)(async()=>{
  const files=process.argv.slice(2);
  if(files[0]==='--verify') {
    check(files.length===3,'node measure.cjs --verify scenarios.json run/results.json');
    const r=verifyPack(files[2],read(files[1]));
    console.log(stages[r.stage],r.spec.revision,'Observations matched and evidence files verified.');
    return;
  }
  check(files.length===4,'node measure.cjs scenarios.json surface.json tasks.json NEW_OUTPUT_DIR');
  const browser=await launch();
  try {
    const r=await run(files,browser);
    console.log(stages[r.stage],r.status,files[3]);
    for(const t of r.results.filter(x=>x.status!=='pass'))
      console.log(t.id,t.viewport,t.status,t.logs.flatMap(l=>l.problem||l.assertions.filter(x=>!x.pass)));
    if(r.status!=='pass') process.exitCode=1;
  } finally {await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=2});
