// The synthetic case never sends a real instruction or supplies a production approval.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {tmpdir} = require('node:os');
const {check} = require('../skills/dstack-mode/scripts/check-handoff.cjs');
const {launch, run, verifyPack, plan} = require('../skills/dstack-usability/scripts/measure.cjs');
const fixture = name => path.join(__dirname, '../docs/examples/ledger', name);
const read = file => JSON.parse(fs.readFileSync(file,'utf8'));
const spec = read(fixture('scenarios.json'));
const surface = read(fixture('prototype.json'));
const tasks = read(fixture('tasks.json'));
const draft = check('draft',spec,tasks);

function exampleWork() {
  return {...structuredClone(tasks), state:'Synthetic test',
    confirmation:{revision:spec.revision, reference:'unit test only', specHash:draft.specHash}};
}

test('draft coverage preserves uncertainty, and cannot stand in for approval', () => {
  assert.equal(draft.checksOK,true);
  assert.deepEqual(draft.assignment,{count:3,total:3});
  assert.equal(draft.scenarios[0].declared.residual.max,2);
  assert.equal(draft.scenarios[0].declared.residual.min,0);
  assert.equal(draft.scenarios[1].declared.residual,null);
  assert.equal(check('plan',spec,tasks).checksOK,false);
  assert.equal(check('plan',spec,exampleWork()).checksOK,true);
  assert.equal(check('plan',{...spec,goal:'changed in place'},exampleWork()).checksOK,false);
  assert.equal(check('acceptance',spec,exampleWork()).checksOK,false);
});

test('missing work, altered criteria, omitted constraints and mismatched versions fail', () => {
  for (const damage of [
    w=>w.tasks.shift(), w=>w.tasks[0].owner='', w=>w.tasks[0].ids.push('S999'),
    w=>w.tasks[0].criteria.S1='Show an alert list', w=>w.tasks[0].constraints=[],
    w=>w.revision='stale', w=>w.confirmation.reference=' '
  ]) {
    const w=exampleWork();
    damage(w);
    assert.equal(check('plan',spec,w).checksOK,false);
  }
  const w=exampleWork();
  w.tasks[0].constraints=[];
  assert.deepEqual(check('plan',spec,w).omittedConstraints,['R1']);
  assert.throws(()=>check('draft',{...spec,scenarios:[...spec.scenarios,spec.scenarios[0]]},tasks),/distinct/);
});

test('declared gaps are visible even with complete assignments', () => {
  const s=structuredClone(spec);
  const [first,second]=s.scenarios;
  first.cognition[0].residual=true;
  first.cognition[0].memory=['scope from list to detail'];
  first.displayed[0].supports=[];
  second.cognition[0].available=['reading'];
  delete second.cognition[0].paths.done;
  const [a,b]=check('draft',s,tasks).scenarios.map(x=>x.declared);
  assert.deepEqual([a.residual.min,a.residual.max,a.memoryTransfers],[1,2,1]);
  assert.deepEqual(a.unlinked,['scope']);
  assert.deepEqual(b.missingFacts,[['C1','limit']]);
  assert.deepEqual(b.missingPaths,[['C1','done']]);
  assert.deepEqual(b.actionLinks,{count:1,total:2});
});

test('empty, misbound and counter-only checks cannot establish an outcome', () => {
  const s=structuredClone(spec);
  for(const expect of [{'rows.text':[]},{'ghost.first':[true]},{}]){
    s.scenarios[0].steps=[{expect}];
    assert.throws(()=>plan(s,surface,tasks));
  }
  s.scenarios[0].steps=[{expect:{overflow:0}}];
  assert.ok(check('development',s,exampleWork()).errors.some(e=>e.includes('No bound node')));
});

test('real browser replay joins three stages and catches a disappearing ledger', {
  skip: process.env.DSTACK_BROWSER_TESTS !== '1' && 'Set DSTACK_BROWSER_TESTS=1 with Playwright and Chromium installed'
}, async () => {
  const parent=fs.realpathSync(tmpdir());
  const root=fs.mkdtempSync(path.join(parent,'dstack-ledger-'));
  const put=(name,data)=>{
    const p=path.join(root,name);
    fs.writeFileSync(p,typeof data==='string'?data:JSON.stringify(data));
    return p;
  };
  const browser=await launch();
  try {
    const s=fixture('scenarios.json');
    const work=exampleWork();
    const at=stage=>path.join(root,stage,'results.json');
    const design=await run([s,fixture('prototype.json'),'-',path.join(root,'design')],browser);
    assert.equal(design.status,'pass');
    const baseline=at('design');
    work.confirmation.designArtifact=design.artifact;
    const taskFile=put('assigned.json',work);
    const build=fs.readFileSync(fixture('ledger.html'),'utf8').replace('id="all"','id="ledger"').replaceAll("get('all')","get('ledger')");
    const target=put('build.html',build);
    const map={...surface,baseline,confirmation:work.confirmation.reference,bindings:{...surface.bindings,all:'#ledger'}};
    const exercise=(stage,file,dir=stage)=>run([s,put(dir+'.json',{...map,stage,target:file}),taskFile,path.join(root,dir)],browser);
    await assert.rejects(()=>exercise('development',fixture('ledger.html')),/cannot reuse design artifact/);
    const dev=await exercise('development',target);
    assert.equal(dev.status,'pass');
    const prior=[baseline,at('development')];
    assert.equal(check('development',spec,work,prior,dev.artifact).checksOK,true);
    const candidate=await exercise('acceptance',target);
    assert.equal(candidate.status,'pass');
    const all=[...prior,at('acceptance')];
    const result=check('acceptance',spec,work,all,candidate.artifact);
    assert.equal(result.checksOK,true,JSON.stringify(result.errors));
    assert.notEqual(result.evidence.development.run,result.evidence.acceptance.run);
    assert.equal(check('acceptance',spec,work,all,'stale').checksOK,false);
    assert.equal(check('acceptance',spec,work,[...prior,at('development')],dev.artifact).checksOK,false);

    const broken=put('broken.html',build.replace('row.hidden = alertsOnly && !isAlert;', 'row.hidden = (alertsOnly || !hasAlert) && !isAlert;'));
    const bad=await exercise('acceptance',broken,'regression');
    const regression=check('acceptance',spec,work,[...prior,at('regression')],bad.artifact);
    assert.equal(regression.checksOK,false);
    assert.deepEqual(regression.evidence.acceptance.failed,['S1']);
    assert.equal(regression.evidence.acceptance.checked.count,3);
    assert.equal(regression.evidence.acceptance.passed.count,2);

    const first=path.join(root,'design',design.results[0].logs[0].file);
    fs.appendFileSync(first+'.png','corrupt');
    assert.throws(()=>verifyPack(baseline,spec),/invalid evidence/);
    assert.equal(check('acceptance',spec,work,all,candidate.artifact).checksOK,false);
  } finally {
    await browser.close();
    assert.equal(path.dirname(fs.realpathSync(root)),parent);
    assert.match(path.basename(root),/^dstack-ledger-[a-zA-Z0-9]+$/);
    fs.rmSync(root,{recursive:true,force:true});
  }
});
