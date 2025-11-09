export default function pickTop(yelpArr = [], evbArr = [], limit = 10) {
  const list = [...yelpArr, ...evbArr];
  // naive: prefer higher Yelp rating and sooner event dates
  const scored = list.map(item => ({
    item,
    score: scoreItem(item)
  }));
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(s => s.item);
}

function scoreItem(x) {
  if (x.type === 'Restaurant') return (x.rating || 0) * 10;
  if (x.type === 'Event') return 5 + (dateScore(x.date));
  return 0;
}

function dateScore(d) {
  if (!d) return 0;
  const dt = new Date(d).getTime();
  const now = Date.now();
  const diffDays = (dt - now) / (1000 * 60 * 60 * 24);
  return diffDays > 0 ? Math.max(0, 10 - Math.min(diffDays, 10)) : 0; // sooner = higher
}
