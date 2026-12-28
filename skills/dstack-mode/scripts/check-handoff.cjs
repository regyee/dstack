// Node only. Inspect declared product scope separately from observed browser evidence.
const { readFileSync } = require('node:fs');
const { createHash } = require('node:crypto');
const { isDeepStrictEqual: equal } = require('node:util');

const read = file => JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const text = v => typeof v === 'string' && !!v.trim();
const digest = v => createHash('sha256').update(JSON.stringify(v)).digest('hex');
const requireThat = (ok, message) => { if (!ok) throw Error(message); };
const ratio = (count, total) => total ? { count, total } : null;
const stages = ['design', 'development', 'acceptance'];

function names(items, field) {
  requireThat(Array.isArray(items) && items.every(text) && new Set(items).size === items.length,
    'Expected a list of distinct names in ' + field);
  return items;
}

// These figures describe the declared inventory. Zero known residuals can coexist with unknown work.
function inventory(s) {
  const ops = s.cognition ?? [], shown = s.displayed ?? [];
  if (!ops.length && !shown.length) return null;
  const ids = names(ops.map(o => o.id), s.id + ' cognition');
  names(shown.map(d => d.id), s.id + ' displayed');
  const stillRequired = [], unknown = [], missingFacts = [], missingPaths = [], unlinked = [];
  let avoidable = 0, facts = 0, outcomes = 0, transfers = 0;
  for (const op of ops) {
    const ref = s.id + '/' + op.id;
    requireThat(text(op.question) && ['A','B','C','D'].includes(op.kind), 'Invalid cognitive operation ' + ref);
    if (op.kind === 'A' || op.kind === 'B') {
      avoidable++;
      requireThat([null,true,false].includes(op.residual), 'Expected residual true, false or null at ' + ref);
      if (op.residual === null) unknown.push(op.id);
      if (op.residual === true) stillRequired.push(op.id);
    }
    transfers += names(op.memory ?? [], ref + ' memory').length;
    const available = names(op.available ?? [], ref + ' available');
    for (const fact of names(op.required ?? [], ref + ' required')) {
      facts++;
      if (!available.includes(fact)) missingFacts.push([op.id, fact]);
    }
    for (const choice of names(op.outcomes ?? [], ref + ' outcomes')) {
      outcomes++;
      if (!text(op.paths?.[choice])) missingPaths.push([op.id, choice]);
    }
  }
  for (const item of shown) {
    const links = names(item.supports, item.id + ' supports');
    requireThat(links.every(id => ids.includes(id)), 'Unknown cognitive operation for ' + item.id);
    if (!links.length) unlinked.push(item.id);
  }
  return {
    residual: avoidable ? { min: stillRequired.length, max: stillRequired.length + unknown.length,
      total: avoidable, stillRequired, unknown } : null,
    decisionEvidence: ratio(facts - missingFacts.length, facts), missingFacts,
    actionLinks: ratio(outcomes - missingPaths.length, outcomes), missingPaths,
    informationLinks: ratio(shown.length - unlinked.length, shown.length), unlinked,
    memoryTransfers: transfers
  };
}

function check(phase, spec, work, reports = [], candidate) {
  requireThat(['draft','plan','development','acceptance'].includes(phase), 'Unknown phase');
  const needed = stages.slice(0, stages.indexOf(phase) + 1);
  requireThat(reports.length <= needed.length, 'Unexpected evidence arguments for ' + phase);
  requireThat(text(spec.revision) && text(spec.role) && text(spec.goal), 'Missing revision, role or goal');
  requireThat(Array.isArray(spec.constraints), 'Declare the constraints array, even when empty');
  requireThat(Array.isArray(spec.scenarios) && spec.scenarios.length && Array.isArray(work.tasks), 'Missing scenarios or tasks');
  const ids = names(spec.scenarios.map(s => s.id), 'scenarios');
  const rules = names(spec.constraints.map(c => c.id), 'constraints');
  requireThat(spec.constraints.every(c => text(c.rule)), 'Empty constraint');
  names(work.tasks.map(t => t.name), 'tasks');
  const errors = [], specHash = digest(spec);
  const issue = (ok, message) => { if (!ok) errors.push(message); };
  issue(work.revision === spec.revision, 'Task revision differs from the brief');
  if (phase !== 'draft') {
    const c = work.confirmation;
    issue(c?.revision === spec.revision && text(c.reference) && c.specHash === specHash,
      'Missing or stale confirmation reference for this revision and scenario file');
  }
  for (const task of work.tasks) {
    issue(text(task.owner), task.name + ' lacks an owner');
    const assigned = names(task.ids, task.name + ' ids');
    issue(assigned.length && assigned.every(id => ids.includes(id)), task.name + ' has empty or unknown scope');
    issue(names(task.constraints, task.name + ' constraints').every(id => rules.includes(id)),
      task.name + ' lists an unknown constraint');
    issue(Object.keys(task.criteria || {}).every(id => assigned.includes(id)), task.name + ' has out-of-scope criteria');
  }
  const omitted = new Set();
  const rows = spec.scenarios.map(s => {
    requireThat([s.name,s.reason,s.outcome,s.counterexample].every(text), 'Incomplete product scenario ' + s.id);
    const applies = names(s.constraints, s.id + ' constraints');
    requireThat(applies.every(id => rules.includes(id)), 'Unknown constraint for ' + s.id);
    const tasks = work.tasks.filter(t => t.ids.includes(s.id));
    const before = errors.length;
    issue(tasks.length, 'Missing assignment for ' + s.id);
    for (const task of tasks) {
      issue(task.criteria?.[s.id] === s.outcome, task.name + ' changed or lost the pass condition for ' + s.id);
      for (const id of applies) if (!task.constraints.includes(id)) {
        omitted.add(id);
        errors.push(task.name + ' omitted ' + id + ' for ' + s.id);
      }
    }
    return { id:s.id, outcome:s.outcome, constraints:applies,
      tasks:tasks.map(t => ({name:t.name, owner:t.owner})),
      assigned:errors.length === before && tasks.every(t => text(t.owner)),
      declared:inventory(s), checks:{} };
  });
  for (const id of rules) if (!rows.some(r => r.assigned && r.constraints.includes(id))) omitted.add(id);
  issue(!omitted.size, 'Uncovered constraints: ' + [...omitted].join(', '));

  const evidence = {};
  const unanchored = needed.length ? spec.scenarios.filter(s => !s.steps?.some(step =>
    Object.entries(step.expect).some(([k,v]) => k.includes('.') && Array.isArray(v) && v.length > 0)
  )).map(s => s.id) : [];
  issue(!unanchored.length, 'No bound node check in ' + unanchored.join(', '));
  let designArtifact;
  for (const [i, stage] of needed.entries()) {
    const index = reports[i];
    try {
      requireThat(text(index), 'Missing results index');
      // Optional sibling skill. Draft and planning checks work with dstack-mode alone.
      const {verifyPack} = require('../../dstack-usability/scripts/measure.cjs');
      const r = verifyPack(index, spec, {allowFailures:true});
      requireThat(r.stage === stage, 'Wrong stage in ' + index);
      if (stage === phase) requireThat(text(candidate) && candidate === r.artifact,
        'Missing or mismatched current candidate identity');
      if (stage === 'design') {
        requireThat(work.confirmation?.designArtifact === r.artifact, 'Design artifact differs from the confirmed version');
        designArtifact = r.artifact;
      }
      else {
        requireThat(designArtifact && r.designArtifact === designArtifact, 'Different or missing design baseline');
        requireThat(equal(r.work, work) && r.map.confirmation === work.confirmation?.reference,
          'Mismatched tasks or confirmation reference');
      }
      const failed = [];
      for (const row of rows) {
        if (unanchored.includes(row.id)) {
          row.checks[stage] = {status:'unverified'};
          continue;
        }
        const records = r.results.filter(t => t.id === row.id);
        const failedSteps = records.flatMap(t => t.logs.filter(l => l.assertions.some(a => !a.pass)).map(l => l.file));
        row.checks[stage] = {status:failedSteps.length ? 'fail' : 'pass', failedSteps};
        if (failedSteps.length) failed.push(row.id);
      }
      const checked = ids.length - unanchored.length;
      evidence[stage] = {index, artifact:r.artifact, run:r.runId, checked:ratio(checked,ids.length),
        passed:ratio(checked-failed.length,ids.length), failed};
      issue(!failed.length, stage + ' failed: ' + failed.join(', '));
    } catch (err) {
      errors.push(stage + ' unverified: ' + err.message);
      evidence[stage] = {index, checked:ratio(0,ids.length), passed:null};
      for (const row of rows) row.checks[stage] = {status:'unverified'};
    }
  }
  return { phase, revision:spec.revision, specHash, checksOK:!errors.length,
    scope:needed.length ? 'Assignments and browser evidence only' : 'Assignment structure only',
    assignment:ratio(rows.filter(r=>r.assigned).length,ids.length), omittedConstraints:[...omitted],
    evidence, scenarios:rows, open:spec.open ?? [], errors };
}

module.exports = {check};
if (require.main === module) {
  try {
    const [phase, spec, work, ...args] = process.argv.slice(2);
    requireThat(work, 'Usage: node check-handoff.cjs draft|plan|development|acceptance scenarios.json tasks.json [current.html or id:BUILD_ID] [design/results.json development/results.json acceptance/results.json]');
    let candidate;
    if (['development','acceptance'].includes(phase)) {
      const target = args.shift();
      if (target) candidate = target.startsWith('id:') ? target.slice(3)
        : createHash('sha256').update(readFileSync(target)).digest('hex');
    }
    const result = check(phase, read(spec), read(work), args, candidate);
    console.log(JSON.stringify(result,null,2));
    if (!result.checksOK) process.exitCode = 1;
  } catch (err) {
    console.error(err.message);
    process.exitCode = 2;
  }
}
