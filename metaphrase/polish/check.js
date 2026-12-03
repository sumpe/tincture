// Metaphrase, Polish: reading the answer patterns and marking a translation.
// No page code here, so the tests can load it beside sentences.js and ../js/trainer.js on its own.

// ---- Patterns ----

// "(a|b) c [d]" → a list of alternatives, each a sequence of pieces: a piece is either text or,
// for a bracket, a list of alternatives of its own. [x] is the alternatives nothing and x.
function parsePattern(pattern) {
  let at = 0;
  function sequence(stops) {
    const pieces = [];
    let text = "";
    while (at < pattern.length && !stops.includes(pattern[at])) {
      const char = pattern[at];
      if (char === "(" || char === "[") {
        if (text) pieces.push(text);
        text = "";
        at++;
        const close = char === "(" ? ")" : "]";
        const options = alternatives(close);
        if (pattern[at] !== close) throw new Error(`${char} without ${close} in "${pattern}"`);
        at++;
        pieces.push(char === "[" ? [[], ...options] : options);
      } else if (char === ")" || char === "]") {
        throw new Error(`${char} without its opening bracket in "${pattern}"`);
      } else {
        text += char;
        at++;
      }
    }
    if (text) pieces.push(text);
    return pieces;
  }
  function alternatives(close) {
    const options = [sequence(["|", close])];
    while (pattern[at] === "|") {
      at++;
      options.push(sequence(["|", close]));
    }
    return options;
  }
  return alternatives(null);
}

// Every sentence a sequence stands for, the first choices first, so the first is the one shown
function expandSequence(pieces) {
  let results = [""];
  for (const piece of pieces) {
    if (typeof piece === "string") {
      results = results.map(start => start + piece);
    } else {
      const longer = [];
      for (const start of results) {
        for (const option of piece) {
          for (const end of expandSequence(option)) longer.push(start + end);
        }
      }
      results = longer;
    }
  }
  return results;
}

const expandPattern = pattern => parsePattern(pattern).flatMap(expandSequence);

// {m|f}: the pattern with every pair's masculine side, and with every pair's feminine side.
// A pattern without pairs is the same for both. The | that splits a pair is the one outside any
// bracket inside it: {(a|b)|(c|d)}.
function genderPatterns(pattern) {
  if (!pattern.includes("{")) return { m: pattern, f: null };
  const sides = { m: "", f: "" };
  let at = 0;
  while (at < pattern.length) {
    if (pattern[at] !== "{") {
      sides.m += pattern[at];
      sides.f += pattern[at];
      at++;
      continue;
    }
    let depth = 0, split = -1, end = -1;
    for (let k = at + 1; k < pattern.length; k++) {
      const char = pattern[k];
      if (char === "(" || char === "[") depth++;
      else if (char === ")" || char === "]") depth--;
      else if (char === "|" && depth === 0 && split < 0) split = k;
      else if (char === "}" && depth === 0) { end = k; break; }
    }
    if (split < 0 || end < 0) throw new Error(`{ without its | or } in "${pattern}"`);
    sides.m += pattern.slice(at + 1, split);
    sides.f += pattern.slice(split + 1, end);
    at = end + 1;
  }
  return sides;
}

// ---- Words ----

const PUNCTUATION = /[.,;:!?"“”„«»]/g;
// Polish letters without their marks; ł isn't a letter with an accent to Unicode, so it's done by hand
const plainLetters = text => text.normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC").replace(/ł/g, "l").replace(/Ł/g, "L");
const POLISH_LETTERS = /[ąćęłńóśźż]/i;

// One space between words and none before punctuation, as an empty [x] at the end leaves "wieczorem ."
const cleanText = text => text.normalize("NFC").replace(/\s+/g, " ").replace(/ ([.,;:!?])/g, "$1").trim();

// A sentence as words. Each word keeps how it's written (shown), the same without punctuation
// (bare) and the key it's compared by. In patterns, *word marks the verb.
function toWords(text) {
  return cleanText(text).split(" ").map((raw, k) => {
    const verb = raw.startsWith("*");
    const shown = verb ? raw.slice(1) : raw;
    let bare = shown.replace(PUNCTUATION, "");
    if (k === 0) bare = bare.charAt(0).toLowerCase() + bare.slice(1); // capitalized only for starting the sentence
    return { shown, bare, key: bare.toLowerCase(), verb };
  }).filter(word => word.key);
}

const wordKeys = words => words.map(word => word.key).join(" ");

// Letters apart, for telling a slip from a different word
function letterDistance(a, b) {
  let previous = Array.from({ length: b.length + 1 }, (_, k) => k);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), previous[j] + 1, row[j - 1] + 1);
    }
    previous = row;
  }
  return previous[b.length];
}

// ---- The sentences ----

// The subject pronoun comes from the English. Polish leaves it out, as the verb says who it is.
const SUBJECTS = [
  ["You (informal) ", ["ty"]],
  ["I ", ["ja"]],
  ["We ", ["my"]],
  ["He ", ["on"]],
  ["She ", ["ona"]],
  ["They ", ["oni", "one"]],
];
function pronounsFor(english) {
  const subject = SUBJECTS.find(([start]) => english.startsWith(start));
  return subject ? subject[1] : [];
}

// sentences.js lists each as [English, tense, pattern, notes, extra note?]
const SENTENCES = SENTENCE_LIST.map(([english, tense, pattern, notes, extra]) =>
  ({ english, tense, pattern, notes: notes ? notes.split(" ") : [], extra }));

// Every accepted answer, as { words, gender } once each: the masculine ones first, so the first is
// the usual answer. gender is "m" or "f" where the sentence has pairs, null where it hasn't.
const answerCache = new Map();
function answersFor(sentence) {
  if (!answerCache.has(sentence.english)) {
    const { m, f } = genderPatterns(sentence.pattern);
    const seen = new Map();
    for (const [pattern, gender] of [[m, f ? "m" : null], [f, "f"]]) {
      if (!pattern) continue;
      for (const text of expandPattern(pattern)) {
        const words = toWords(text);
        const key = wordKeys(words);
        if (!seen.has(key)) seen.set(key, { words, gender });
      }
    }
    answerCache.set(sentence.english, [...seen.values()]);
  }
  return answerCache.get(sentence.english);
}
const isGendered = sentence => sentence.pattern.includes("{");

const capitalize = text => text.charAt(0).toUpperCase() + text.slice(1);

// The answer to show, with the pronoun in front when it was typed
function withPronoun(words, pronoun) {
  if (!pronoun || !words.length) return words;
  const [first, ...rest] = words;
  return [{ shown: pronoun, bare: pronoun, key: pronoun, verb: false }, { ...first, shown: first.bare + first.shown.slice(first.bare.length) }, ...rest];
}
const wordsAsText = words => capitalize(words.map(word => word.shown).join(" "));

// The usual answer, as text; for a gender, the usual answer of that gender
const mainAnswer = (sentence, gender = null) => {
  const answers = answersFor(sentence);
  const answer = (gender && answers.find(a => a.gender === gender)) || answers[0];
  return wordsAsText(answer.words);
};

function sentenceNotes(sentence) {
  const notes = sentence.notes.map(key => NOTES[key]);
  if (sentence.extra) notes.push(sentence.extra);
  return notes.filter(Boolean);
}

// ---- Marking ----

// Two words close enough that one was probably meant for the other
const looksAlike = (a, b) => plainLetters(a) === plainLetters(b) || letterDistance(a, b) <= Math.max(1, Math.floor(Math.max(a.length, b.length) / 2));

// Word by word, the cheapest way from what was typed to an answer: words kept, swapped, missing
// or extra. Swapping two unlike words costs nearly as much as dropping one and adding the other.
function align(typed, answer) {
  const n = typed.length, m = answer.length;
  const swapCost = (i, j) => typed[i].key === answer[j].key ? 0 : looksAlike(typed[i].key, answer[j].key) ? 1 : 1.9;
  const cost = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => i === 0 ? j : j === 0 ? i : 0));
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      cost[i][j] = Math.min(cost[i - 1][j - 1] + swapCost(i - 1, j - 1), cost[i - 1][j] + 1, cost[i][j - 1] + 1);
    }
  }
  const steps = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && cost[i][j] === cost[i - 1][j - 1] + swapCost(i - 1, j - 1)) {
      i--; j--;
      steps.push({ type: swapCost(i, j) === 0 ? "same" : "swap", typed: typed[i], answer: answer[j] });
    } else if (i > 0 && cost[i][j] === cost[i - 1][j] + 1) {
      i--;
      steps.push({ type: "extra", typed: typed[i] });
    } else {
      j--;
      steps.push({ type: "missing", answer: answer[j] });
    }
  }
  return { cost: cost[n][m], steps: steps.reverse() };
}

// The words a preposition, or nie, has to stay in front of, whatever the order of the rest
const BOUND = new Set("w we na do z ze o od bez dla przed za pod nad po przez u przy obok koło jako nie".split(" "));

// The same words as the answer in another order: right, as Polish word order is free, as long as
// each preposition and nie still comes just before the word it did
function sameWordsReordered(typed, answer) {
  if (typed.length !== answer.length) return false;
  const count = words => {
    const counts = new Map();
    for (const word of words) counts.set(word, (counts.get(word) || 0) + 1);
    return counts;
  };
  const sameBag = (a, b) => a.size === b.size && [...a].every(([word, n]) => b.get(word) === n);
  const typedKeys = typed.map(word => word.key), answerKeys = answer.map(word => word.key);
  if (!sameBag(count(typedKeys), count(answerKeys))) return false;
  const pairs = keys => keys.slice(0, -1).map((key, k) => BOUND.has(key) ? key + " " + keys[k + 1] : null).filter(Boolean);
  const typedPairs = count(pairs(typedKeys)), answerPairs = count(pairs(answerKeys));
  return [...answerPairs].every(([pair, n]) => (typedPairs.get(pair) || 0) >= n);
}

// What was typed, against the closest accepted answer. The subject pronoun may be typed or left out.
function markAnswer(sentence, text) {
  const typed = toWords(text);
  const tries = [{ words: typed, pronoun: null }];
  if (typed.length && pronounsFor(sentence.english).includes(typed[0].key)) {
    tries.push({ words: typed.slice(1), pronoun: typed[0].key });
  }
  const answers = answersFor(sentence);
  let best = null;
  for (const answer of answers) {
    for (const { words, pronoun } of tries) {
      const { cost, steps } = align(words, answer.words);
      if (!best || cost < best.cost) best = { cost, steps, answer, pronoun };
    }
  }
  // Not word for word, but another order of the right words: that's a right answer too
  if (best.cost > 0) {
    for (const answer of answers) {
      for (const { words, pronoun } of tries) {
        if (words.length && sameWordsReordered(words, answer.words)) return markedResult(sentence, answer, pronoun, null, true);
      }
    }
  }
  return markedResult(sentence, best.answer, best.pronoun, best, false, text);
}

function markedResult(sentence, answer, pronoun, best, reordered, text) {
  const right = reordered || best.cost === 0;
  // The answer word by word, each marked if it's not what was typed
  const words = withPronoun(answer.words, pronoun).map(word => ({ ...word, changed: false }));
  if (best) {
    let k = pronoun ? 1 : 0;
    for (const step of best.steps) {
      if (step.type === "extra") continue;
      if (step.type !== "same") words[k].changed = true;
      k++;
    }
  }
  words[0].shown = capitalize(words[0].shown);
  // The usual answer is the first of its gender; a reordered answer is shown in its usual order
  const usual = answer === answersFor(sentence).find(a => a.gender === answer.gender);
  const notes = reordered ? [["Inny szyk wyrazów, też dobrze: po polsku szyk jest dość swobodny.", "A different word order, also right: Polish word order is fairly free."]]
    : right ? [] : notesWhenWrong(best, text);
  return { right, usual, reordered, gender: answer.gender, marked: words, notes };
}

// A note for each word that's wrong. When the answer is close, every wrong word gets one, even
// with nothing more to say than which word, so a word too many or too few is never left unexplained.
function notesWhenWrong({ steps }, text) {
  const notes = [];
  const close = steps.filter(step => step.type !== "same").length <= 3;
  for (const step of steps) {
    let note = null;
    if (step.type === "swap") {
      const { bare: t } = step.typed, { bare: a } = step.answer;
      note = explainSwap(step.typed, step.answer) || (close ? [`«${t}» → «${a}».`, `“${t}” → “${a}”.`] : null);
    } else if (step.type === "extra" && close) {
      const t = step.typed.bare;
      note = [`«${t}» jest tu zbędne.`, `“${t}” shouldn't be there.`];
    } else if (step.type === "missing" && close) {
      note = [`Brakuje «${step.answer.bare}».`, `“${step.answer.bare}” is missing.`];
    }
    if (note && !notes.some(([pl]) => pl === note[0])) notes.push(note);
  }
  // Written without any Polish letters at all, where the answer needs them
  if (!POLISH_LETTERS.test(text) && steps.some(step => step.answer && POLISH_LETTERS.test(step.answer.key))) {
    notes.push(["Polskie litery się liczą: ą, ć, ę, ł, ń, ó, ś, ź, ż.", "The Polish letters count: ą, ć, ę, ł, ń, ó, ś, ź, ż."]);
  }
  return notes;
}

// Why one word should be another, where there's something useful to say
function explainSwap(typed, answer) {
  const t = typed.bare, a = answer.bare, tk = typed.key, ak = answer.key;
  const swap = `«${t}» → «${a}»`, swapEn = `“${t}” → “${a}”`;
  // -ę against -e: the letter that tells I from he or she (pracuję, pracuje)
  if (answer.verb && ak.endsWith("ę") && tk === ak.slice(0, -1) + "e") {
    return [`${swap}: z ę na końcu to ja; «${t}» to on albo ona.`, `${swapEn}: with ę at the end it's ja (I); “${t}” is on or ona (he or she).`];
  }
  if (plainLetters(tk) === plainLetters(ak)) return [`${swap}: tylko polskie litery.`, `${swapEn}: just the Polish letters.`];
  if (answer.verb && looksAlike(tk, ak)) return [`${swap}: sprawdź osobę, czas i aspekt czasownika.`, `${swapEn}: check the verb's person, tense and aspect.`];
  // Same start, other ending: most likely the case
  if (tk.length > 2 && ak.length > 2 && plainLetters(tk).slice(0, 3) === plainLetters(ak).slice(0, 3)) {
    return [`${swap}: sprawdź końcówkę: przypadek, liczbę albo rodzaj.`, `${swapEn}: check the ending: the case, number or gender.`];
  }
  if (letterDistance(tk, ak) === 1) return [`${swap}: jedna litera.`, `${swapEn}: one letter.`];
  return null;
}

// ---- Gloss mode ----

// After a subject, a word like "work" is the verb (I work); anywhere else, the noun (at work).
const SUBJECT_WORDS = new Set(["i", "you", "he", "she", "we", "they", "informal"]);
const glossKey = word => word.toLowerCase().replace(/[’']s$/, "");

// The English as pieces of text, each word with a Polish base form carrying it:
// [{ text: "We " }, { text: "decided", gloss: "zdecydować" }, { text: " to " }, …]
function glossSegments(sentence) {
  const overrides = GLOSS_OVERRIDES[sentence.english] || {};
  const parts = sentence.english.split(/([\p{L}’']+)/u); // the words are at the odd places
  const segments = [];
  let previous = null;
  for (let k = 0; k < parts.length; k++) {
    const part = parts[k];
    if (k % 2 === 0) {
      if (part) segments.push({ text: part });
      continue;
    }
    // The longest idiom starting here, up to four words apart from single spaces
    let found = null;
    for (let words = 4; words >= 2 && !found; words--) {
      const last = k + 2 * (words - 1);
      if (last >= parts.length) continue;
      const between = [];
      for (let j = k + 1; j < last; j += 2) between.push(parts[j]);
      if (between.some(space => space !== " ")) continue;
      const key = [];
      for (let j = k; j <= last; j += 2) key.push(glossKey(parts[j]));
      const phrase = key.join(" ");
      const entry = overrides[phrase] ?? GLOSS_PHRASES[phrase];
      if (entry) found = { last, entry };
    }
    if (found) {
      segments.push({ text: parts.slice(k, found.last + 1).join(""), gloss: found.entry });
      previous = glossKey(parts[found.last]);
      k = found.last;
      continue;
    }
    const key = glossKey(part);
    let entry = overrides[key] ?? GLOSSES[key];
    if (entry && entry.verb) entry = SUBJECT_WORDS.has(previous) ? entry.verb : entry.noun;
    segments.push(entry ? { text: part, gloss: entry } : { text: part });
    previous = key;
  }
  return segments;
}
