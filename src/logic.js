// Pure logic, shared between the built page and test.js.

// Draw order: probability proportional to frequency^WEIGHT_EXP.
// 1.0 = true frequency (top words dominate early), 0 = uniform shuffle.
const WEIGHT_EXP = 0.5;

function weight(zipf) {
	return Math.pow(10, zipf * WEIGHT_EXP);
}

// One entry per line: "word zipf", pre-sorted by zipf descending.
function parseData(text) {
	return text
		.trim()
		.split('\n')
		.map((line) => {
			const i = line.lastIndexOf(' ');
			const zipf = Number(line.slice(i + 1));
			return { word: line.slice(0, i), zipf, w: weight(zipf) };
		});
}

// Weighted draw without replacement over the undecided rest of the pool.
function pickNext(words, decisions, rand = Math.random) {
	let total = 0;
	for (const w of words) if (!decisions[w.word]) total += w.w;
	if (total === 0) return null;
	let r = rand() * total;
	for (const w of words) {
		if (decisions[w.word]) continue;
		r -= w.w;
		if (r <= 0) return w;
	}
	// float rounding tail: return the last undecided word
	for (let i = words.length - 1; i >= 0; i--) {
		if (!decisions[words[i].word]) return words[i];
	}
	return null;
}

if (typeof module !== 'undefined') {
	module.exports = { WEIGHT_EXP, weight, parseData, pickNext };
}
