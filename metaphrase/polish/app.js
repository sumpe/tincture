// Metaphrase, Polish: an English sentence to translate into Polish.
// The patterns and the marking are in check.js; the shared helpers in ../js/trainer.js.

const TENSES = {
  pres: ["czas teraźniejszy", "present"],
  past: ["czas przeszły", "past"],
};
const TENSE_CHOICES = {
  pres: ["Tylko czas teraźniejszy", "Only the present"],
  past: ["Tylko czas przeszły", "Only the past"],
  both: ["Czas teraźniejszy i przeszły", "The present and the past"],
};
// The other gender's answer, when the sentence has one
const OTHER_GENDER = {
  m: ["f", "Forma żeńska", "Feminine"],
  f: ["m", "Forma męska", "Masculine"],
};

// 1 zdanie, 2 zdania, 5 zdań, 22 zdania
function sentencesWord(n) {
  if (n === 1) return "zdanie";
  const last = n % 10, lastTwo = n % 100;
  return last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? "zdania" : "zdań";
}

// ---- Settings ----

// localStorage can be missing or refused (some browsers, files opened from disk).
function loadSetting(name, fallback) {
  try { return localStorage.getItem("metaphrase-pl-" + name) ?? fallback; } catch { return fallback; }
}
function saveSetting(name, value) {
  try { localStorage.setItem("metaphrase-pl-" + name, value); } catch { /* not remembered, that's all */ }
}

let tense = "both";
let questionCount = 20;
let tableTense = "pres";

const poolFor = chosen => SENTENCES.filter(sentence => chosen === "both" || sentence.tense === chosen);

// ---- Gloss mode ----

// When it's on, the words of the English show their Polish base form on hover or tap.
let glossMode = loadSetting("gloss", "off") === "on";
const glossSlip = makeElement("div", "gloss");
glossSlip.setAttribute("aria-hidden", "true");
glossSlip.lang = "pl";
document.body.append(glossSlip);
let glossedWord = null;

function setGlossMode(on) {
  glossMode = on;
  saveSetting("gloss", on ? "on" : "off");
  byId("gloss").checked = on;
  byId("gtog").setAttribute("aria-pressed", String(on));
  if (questions.length && !byId("quiz").hidden) showEnglish(questions[questionIndex]);
}

// The sentence, its glossed words underlined with dots in gloss mode
function showEnglish(sentence) {
  hideGloss();
  const line = byId("en");
  line.textContent = "";
  if (!glossMode) { line.textContent = sentence.english; return; }
  for (const { text, gloss } of glossSegments(sentence)) {
    if (!gloss) { line.append(text); continue; }
    const word = makeElement("span", "gw", text);
    word.dataset.pl = gloss;
    word.tabIndex = 0;
    line.append(word);
  }
}

// The slip above the word, kept inside the window; below the word when there's no room above
function showGloss(word) {
  glossedWord = word;
  glossSlip.textContent = word.dataset.pl;
  const box = word.getBoundingClientRect(), width = document.documentElement.clientWidth;
  const left = Math.max(8, Math.min(box.left + box.width / 2 - glossSlip.offsetWidth / 2, width - glossSlip.offsetWidth - 8));
  let top = box.top - glossSlip.offsetHeight - 6;
  if (top < 8) top = box.bottom + 6;
  glossSlip.style.left = left + "px";
  glossSlip.style.top = top + "px";
  glossSlip.classList.add("on");
}
function hideGloss() {
  glossedWord = null;
  glossSlip.classList.remove("on");
}

{
  const line = byId("en");
  const glossedIn = event => event.target.closest ? event.target.closest(".gw") : null;
  // A mouse shows the slip while it rests on the word; a finger or pen taps it on and off.
  line.addEventListener("pointerover", event => { if (event.pointerType === "mouse" && glossedIn(event)) showGloss(glossedIn(event)); });
  line.addEventListener("pointerout", event => { const word = glossedIn(event); if (word && !word.contains(event.relatedTarget)) hideGloss(); });
  line.addEventListener("pointerup", event => {
    const word = glossedIn(event);
    if (!word || event.pointerType === "mouse") return;
    if (glossedWord === word) hideGloss(); else showGloss(word);
  });
  line.addEventListener("focusin", event => { if (glossedIn(event)) showGloss(glossedIn(event)); });
  line.addEventListener("focusout", hideGloss);
  document.addEventListener("pointerdown", event => { if (!glossedIn(event)) hideGloss(); });
  addEventListener("scroll", hideGloss, true);
}

byId("gloss").checked = glossMode;
byId("gtog").setAttribute("aria-pressed", String(glossMode));
byId("gloss").onchange = event => setGlossMode(event.target.checked);
byId("gtog").onclick = () => setGlossMode(!glossMode);

singleChoice("tense", value => { tense = value; describePool(); });
singleChoice("count", value => { questionCount = Number(value); describePool(); });
singleChoice("ttense", value => { tableTense = value; buildTables(); });

// The tenses chosen, how many sentences that is, and a warning when the round would be shorter than asked
function describePool() {
  const [polish, english] = TENSE_CHOICES[tense];
  const size = poolFor(tense).length;
  const short = size < questionCount;
  setText(byId("about"),
    `${polish}: ${size} ${sentencesWord(size)}` + (short ? `, więc runda będzie ich miała ${size}.` : "."),
    `${english}: ${size} sentences` + (short ? `, so the round will be ${size}.` : "."));
}

describePool();

const answerInput = byId("ans"), feedback = byId("fb"), mainButton = byId("go");
const progress = byId("prog"), scoreLabel = byId("score"), progressBar = byId("fill");
addLetterKeys(["ą", "ć", "ę", "ł", "ń", "ó", "ś", "ź", "ż"], answerInput);

// ---- Showing an answer ----

// The answer, with the words that differ from what was typed underlined
function markedAnswer(marked) {
  const span = makeElement("span");
  marked.forEach((word, k) => {
    if (k > 0) span.append(" ");
    span.append(word.changed ? makeElement("span", "end", word.shown) : word.shown);
  });
  return span;
}

const englishSentence = sentence => {
  const span = makeElement("span", null, sentence.english);
  span.lang = "en";
  return span;
};

// ---- The round ----

let questions = [], questionIndex = 0, score = 0, mistakes = [];
let phase = ""; // "ask" while the player answers, "review" while the answer shows

function startRound() {
  questions = shuffled(poolFor(tense)).slice(0, questionCount);
  questionIndex = 0;
  score = 0;
  mistakes = [];
  showSection("quiz");
  showQuestion();
}

function showScore() {
  setText(scoreLabel, `Punkty ${score}`, `Score ${score}`);
}

function showQuestion() {
  const sentence = questions[questionIndex];
  const number = questionIndex + 1, total = questions.length;
  phase = "ask";
  setText(progress, `Zdanie ${number} z ${total}`, `Sentence ${number} of ${total}`);
  showScore();
  showProgress(progressBar, questionIndex, score, total);
  showEnglish(sentence);
  setText(byId("tag"), ...TENSES[sentence.tense]);
  feedback.hidden = true;
  answerInput.value = "";
  answerInput.readOnly = false;
  answerInput.className = "";
  setLetterKeysEnabled(true);
  setText(mainButton, "Sprawdź", "Check");
  answerInput.focus();
}

function checkAnswer() {
  const sentence = questions[questionIndex];
  const typed = answerInput.value.trim();
  if (!typed) { answerInput.focus(); return; }
  const result = markAnswer(sentence, typed);
  answerInput.readOnly = true;
  answerInput.className = result.right ? "ok" : "bad";
  setLetterKeysEnabled(false);

  if (result.right) score++;
  else mistakes.push({ sentence, typed, marked: result.marked });

  feedback.hidden = false;
  feedback.className = "fb " + (result.right ? "ok" : "bad");
  feedback.textContent = "";
  const answer = makeElement("span", "fa");
  answer.append(markedAnswer(result.marked));
  if (result.right) feedback.append(setText(makeElement("span"), "Dobrze", "Correct"), ": ", answer);
  else feedback.append(setText(makeElement("span"), "Odpowiedź", "Answer"), ": ", answer);

  for (const [pl, en] of result.notes) feedback.append(setText(makeElement("span", "fix"), pl, en));
  // A right answer that isn't the usual one: the usual one too, in the same gender
  const usual = mainAnswer(sentence, result.gender);
  if (result.right && !result.usual) {
    feedback.append(setText(makeElement("span", "k"), `Najczęściej: ${usual}`, `Most often: ${usual}`));
  }
  for (const [pl, en] of sentenceNotes(sentence)) feedback.append(setText(makeElement("span", "rule"), pl, en));
  // Where the gender shows, the other gender's answer
  if (result.gender) {
    const [other, polishLabel, englishLabel] = OTHER_GENDER[result.gender];
    const otherAnswer = mainAnswer(sentence, other);
    feedback.append(setText(makeElement("span", "k"), `${polishLabel}: ${otherAnswer}`, `${englishLabel}: ${otherAnswer}`));
  }

  showScore();
  showProgress(progressBar, questionIndex + 1, score, questions.length);
  const isLast = questionIndex === questions.length - 1;
  setText(mainButton, isLast ? "Zobacz wyniki" : "Dalej", isLast ? "See results" : "Next");
  phase = "review";
}

function nextQuestion() {
  questionIndex++;
  if (questionIndex < questions.length) showQuestion();
  else showResults();
}

function onMainButton() {
  if (phase === "ask") checkAnswer();
  else nextQuestion();
}

onEnter(answerInput, onMainButton);

// ---- Results ----

function showResults() {
  hideGloss();
  showSection("done");
  const total = questions.length, percent = Math.round(score / total * 100);
  byId("res").textContent = `${score} / ${total}`;
  const perfect = mistakes.length === 0;
  setText(byId("pct"), `${percent}% poprawnych` + (perfect ? ", bez błędów" : ""), `${percent}% correct` + (perfect ? ", no mistakes" : ""));

  const table = byId("miss");
  byId("misshead").hidden = table.hidden = perfect;
  [...table.tBodies].forEach(body => body.remove());
  const body = table.createTBody();
  for (const { sentence, typed, marked } of mistakes) {
    const row = body.insertRow();
    const heading = makeElement("th");
    heading.scope = "row";
    heading.append(englishSentence(sentence));
    row.append(heading);
    const cell = row.insertCell();
    const answer = makeElement("span", "yes");
    answer.append(markedAnswer(marked));
    cell.append(makeElement("span", "no", typed), answer);
  }
}

// ---- The sentences ----

// Every sentence of one tense, with its usual answer, and the feminine one under it where it differs
function buildTables() {
  const sentences = poolFor(tableTense);
  const [polish, english] = TENSES[tableTense];
  const where = tableTense === "pres" ? "w czasie teraźniejszym" : "w czasie przeszłym";
  setText(byId("tcount"), `${sentences.length} ${sentencesWord(sentences.length)} ${where}`, `${sentences.length} sentences in the ${english}`);
  const table = byId("tbl");
  table.textContent = "";
  const header = table.createTHead().insertRow();
  header.append(setText(makeElement("th"), "angielski", "English"), setText(makeElement("th"), "polski", "Polish"));
  const body = table.createTBody();
  for (const sentence of sentences) {
    const row = body.insertRow();
    row.insertCell().append(englishSentence(sentence));
    const cell = row.insertCell();
    cell.append(mainAnswer(sentence));
    if (isGendered(sentence)) cell.append(makeElement("span", "f", mainAnswer(sentence, "f")));
  }
}

// ---- Wiring ----

byId("start").onclick = startRound;
mainButton.onclick = onMainButton;
byId("again").onclick = startRound;
byId("change").onclick = () => showSection("setup");
window.addEventListener("hashchange", updateView);
updateView();
