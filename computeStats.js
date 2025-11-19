const SUBJECTS = [
  'English',
  'Mathematics',
  'Science',
  'Social Studies',
  'Computing',
  'Creative Arts and Design',
  'Career Technology',
  'Ghanaian Language and Culture',
  'Religious and Moral Education',
  'French Language'
];

const CORE_SUBJECTS = ['Mathematics', 'Science', 'English', 'Social Studies'];

function scoreToPoint(s) {
  // Updated grade mapping per user (lower point is better)
  // 90-100 = 1, 85-89 = 2, 80-84 = 3, 75-79 = 4, 70-74 = 5,
  // 65-69 = 6, 60-64 = 7, 50-59 = 8, 0-49 = 9
  if (s >= 90) return 1;
  if (s >= 85) return 2;
  if (s >= 80) return 3;
  if (s >= 75) return 4;
  if (s >= 70) return 5;
  if (s >= 65) return 6;
  if (s >= 60) return 7;
  if (s >= 50) return 8;
  return 9;
}

function toNumber(v){
  if (v === null || v === undefined || v === '') return NaN;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

export function computeStats(registered = [], entries = []){
  // Build quick lookup for entries by studentId
  const entriesById = {};
  for (const e of entries){
    entriesById[e.studentId] = e;
  }

  // Subject stats
  const subjStats = {};
  for (const sub of SUBJECTS){
    const scores = [];
    for (const e of entries){
      const val = e.scores && (e.scores[sub] !== undefined ? e.scores[sub] : undefined);
      const n = toNumber(val);
      if (!isNaN(n)) scores.push(n);
    }
    if (scores.length > 0){
      const avg = scores.reduce((a,b)=>a+b,0)/scores.length;
      subjStats[sub] = { avg: Number(avg.toFixed(1)), min: Math.min(...scores), max: Math.max(...scores), count: scores.length };
    } else {
      subjStats[sub] = { avg: null, min: null, max: null, count: 0 };
    }
  }

  const subjectStats = SUBJECTS.map(s => ({ name: s, average: subjStats[s].avg, min: subjStats[s].min, max: subjStats[s].max, count: subjStats[s].count }));

  // Student stats — compute averages and BECE aggregate (core 4 + best 2 optional)
  const studentStats = registered.map(s => {
    const entry = entriesById[s.studentId] || { scores: {} };
    const scoresObj = entry.scores || {};
    const numericScores = SUBJECTS.map(sub => ({ sub, val: toNumber(scoresObj[sub]) }));
    const takenVals = numericScores.filter(x => !isNaN(x.val)).map(x => x.val);
    const avg = takenVals.length ? Number((takenVals.reduce((a,b)=>a+b,0)/takenVals.length).toFixed(1)) : null;

    // compute points per subject
    const points = {};
    for (const {sub, val} of numericScores){
      points[sub] = isNaN(val) ? null : scoreToPoint(val);
    }

    // Check core subjects presence and compute core raw score sum
    let beceAggregate = null;
    let beceSubjectsUsed = [];
    const corePoints = [];
    let coreMissing = false;
    let coreRawSum = null;
    for (const core of CORE_SUBJECTS){
      const p = points[core];
      const raw = numericScores.find(x => x.sub === core)?.val;
      if (p === null || p === undefined || raw === undefined || isNaN(raw)) { coreMissing = true; break; }
      corePoints.push({ sub: core, point: p, raw });
    }
    if (!coreMissing){
      // compute sum of raw core scores (used for tie-breaking)
      coreRawSum = corePoints.reduce((a,b)=>a + (b.raw || 0), 0);
      // collect optional subjects
      const optional = SUBJECTS.filter(su => !CORE_SUBJECTS.includes(su)).map(su => ({ sub: su, point: points[su] })).filter(x => x.point !== null && x.point !== undefined);
      if (optional.length >= 2){
        // pick best two (lowest points)
        optional.sort((a,b)=>a.point - b.point);
        const bestTwo = optional.slice(0,2);
        const sumCore = corePoints.reduce((a,b)=>a+b.point,0);
        const sumBest = bestTwo.reduce((a,b)=>a+b.point,0);
        beceAggregate = sumCore + sumBest;
        beceSubjectsUsed = corePoints.map(c=>c.sub).concat(bestTwo.map(b=>b.sub));
      } else {
        beceAggregate = null; // not enough optional subjects
      }
    }

    return { id: s.id, studentId: s.studentId, name: s.name, scores: scoresObj, average: avg, subjectsTaken: takenVals.length, points, beceAggregate, beceSubjectsUsed, coreRawSum };
  }).sort((a,b)=>{
    // Primary: BECE aggregate (ascending — lower is better). Nulls go last.
    if (a.beceAggregate === null && b.beceAggregate === null) {
      // both missing aggregates -> fall back to average (desc) then name
      if (a.average === null && b.average === null) return a.name.localeCompare(b.name);
      if (a.average === null) return 1;
      if (b.average === null) return -1;
      return b.average - a.average;
    }
    if (a.beceAggregate === null) return 1;
    if (b.beceAggregate === null) return -1;
    if (a.beceAggregate !== b.beceAggregate) return a.beceAggregate - b.beceAggregate;
    // aggregates equal -> tie-breaker: use sum of raw core subject scores (higher is better)
    const aCore = a.coreRawSum;
    const bCore = b.coreRawSum;
    if ((aCore === null || aCore === undefined) && (bCore === null || bCore === undefined)){
      // both missing core raw -> fall back to average then name
      if (a.average === null && b.average === null) return a.name.localeCompare(b.name);
      if (a.average === null) return 1;
      if (b.average === null) return -1;
      return b.average - a.average;
    }
    if (aCore === null || aCore === undefined) return 1;
    if (bCore === null || bCore === undefined) return -1;
    if (aCore !== bCore) return bCore - aCore; // higher raw core sum wins
    // final fallback: average, then name
    if (a.average === null && b.average === null) return a.name.localeCompare(b.name);
    if (a.average === null) return 1;
    if (b.average === null) return -1;
    return b.average - a.average;
  });

  // Overall stats
  const allScores = [];
  for (const e of entries){
    for (const sub of SUBJECTS){
      const n = toNumber(e.scores ? e.scores[sub] : undefined);
      if (!isNaN(n)) allScores.push(n);
    }
  }
  const overallStats = {};
  if (allScores.length){
    const overallAvg = Number((allScores.reduce((a,b)=>a+b,0)/allScores.length).toFixed(1));
    overallStats.overallAvg = overallAvg;
    overallStats.overallMin = Math.min(...allScores);
    overallStats.overallMax = Math.max(...allScores);
    overallStats.passRate = Number(((allScores.filter(s=>s>=50).length / allScores.length)*100).toFixed(1));
    overallStats.totalScores = allScores.length;
  } else {
    overallStats.overallAvg = null;
    overallStats.overallMin = null;
    overallStats.overallMax = null;
    overallStats.passRate = null;
    overallStats.totalScores = 0;
  }

  const topTen = studentStats.filter(s => s.beceAggregate !== null).slice(0,10);

  return { SUBJECTS, subjectStats, studentStats, overallStats, topTen };
}

export default computeStats;
