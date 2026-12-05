(() => {
  'use strict';

  const EMBEDDED_DICTIONARY_EN = '# unit: 1\ntasty;pyszny\nawful;okropny\nhungry;głodny\nthirsty;spragniony\nbored;znudzony\nexcited;podekscytowany\nfine;dobrze\nangry;zły\npear;gruszka\nplum;śliwka\ntomato;pomidor\ncucumber;ogórek\nbiscuit;ciastko\ncereal;płatki|owsianka\nmilk;mleko\n# unit: 2\nget up;wstawać\nhave breakfast;jeść śniadanie\ngo to school;iść do szkoły\nhave dinner;jeść obiad\ntidy my room;sprzątać swój pokój\nrelax;odpoczywać\ndo my homework;odrabiać zadanie domowe\ngo to bed;iść spać\nMonday;poniedziałek\nTuesday;wtorek\nWednesday;środa\nThursday;czwartek\nFriday;piątek\nSaturday;sobota\nSunday;niedziela';
  const EMBEDDED_DICTIONARY_DE = 'Gehen wir einfach über die Ampel.;Przejdźmy po prostu na światłach.\nBei Rot! Das darf man doch nicht.;Na czerwonym? Tego nie wolno przecież robić!\nIch bin schon angeschnallt.;Już zapięłam pasy.\nDann können wir weiterfahren.;To możemy jechać dalej.\nSoll ich dir noch etwas erklären?;Czy mam ci coś jeszcze wyjaśnić?\nJa, während der Prüfung geht das nicht mehr.;Tak, podczas egzaminu jest to już niemożliwe.\nWo ist der Entwerter?;Gdzie jest kasownik?\nZwischen der Tür und den Sitzen.;Między drzwiami a siedzeniami.\nWie macht man einen Führerschein?;Jak robi się prawo jazdy?\nZuerst gibt es den Theorieunterricht.;Najpierw są zajęcia teoretyczne.\nWarum bist du so aufgeregt?;Dlaczego jesteś tak zdenerwowany?\nWeil ich zum ersten Mal hinterm Steuer sitze.;Ponieważ pierwszy raz siedzę za kierownicą.\nWie war die erste Fahrt?;Jaka była pierwsza jazda?\nIch habe zweimal den Motor abgewürgt.;Dwukrotnie zgasł mi silnik.\nUnd wie ist dein Fahrlehrer?;A jaki jest twój instruktor jazdy?\nZiemlich unsympathisch und ungeduldig.;Dość niesympatyczny i niecierpliwy.\nDer Reifen ist leider geplatzt.;Niestety, dętka pękła.\nBleib ruhig. Er wird gleich repariert.;Spokojnie. Zaraz będzie naprawiana.\nIst die Batterie wieder leer?;Czy akumulator jest znów rozładowany?\nJa, aber sie wird gerade aufgeladen.;Tak, ale właśnie jest ładowany.\nWas wird nach dem Unfall gemacht?;Co robi się po wypadku?\nEine Schadensmeldung an die Versicherung.;Zgłoszenie szkody do ubezpieczyciela.\nUnd was wird dann gemacht?;A co robi się potem?\nDann wird beschrieben, was kaputt ist.;Potem opisuje się, co jest uszkodzone.\nBist du verletzt?;Czy jesteś ranny?\nJa, mein Bein blutet ganz schön stark.;Tak, moja noga bardzo krwawi.\nMachst du den Verband um die Wunde?;Czy założysz opatrunek wokół rany?\nIch weiß nicht, ob das nötig ist.;Nie wiem, czy jest to konieczne.\nWie ist der Unfall passiert?;Jak wydarzył się wypadek?\nDer Fahrer ist gegen einen Jungen gefahren.;Kierowca wjechał w chłopca.\nIst der Fahrer zu schnell gefahren?;Czy kierowca jechał za szybko?\nSchwer zu sagen, ob er zu schnell war.;Trudno powiedzieć, czy jechał za szybko.';

  const STORAGE_PREFIX = 'demo:';
  const THEME_KEY = 'demo:theme';
  const PALETTE_KEY = 'demo:palette';
  const REWARD_DEFS_KEY = 'demo:rewards:defs';
  const REWARD_EARNED_KEY = 'demo:rewards:earned';
  const LANGUAGE_PROFILES = {
    ola: {
      id: 'ola', label: 'Angielski \u2192 Polski', pair: 'Angielski \u2192 Polski', file: 'slowa.txt', foreignCode: 'EN',
      foreignName: 'ANGIELSKI', polishName: 'POLSKI', polishNameLower: 'polski', foreignNameLower: 'angielski',
      ignoreLabel: 'Ignoruj polskie znaki', foreignLocale: 'en-US',
      defaultMode: 'mix', defaultIgnoreDiacritics: false, embedded: EMBEDDED_DICTIONARY_EN
    },
    maly: {
      id: 'maly', label: 'Niemiecki \u2192 Polski', pair: 'Niemiecki \u2192 Polski', file: 'slowa_N.txt', foreignCode: 'DE',
      foreignName: 'NIEMIECKI', polishName: 'POLSKI', polishNameLower: 'polski', foreignNameLower: 'niemiecki',
      ignoreLabel: 'Ignoruj niemieckie znaki', foreignLocale: 'de-DE',
      defaultMode: 'pl-foreign', defaultIgnoreDiacritics: true, embedded: EMBEDDED_DICTIONARY_DE
    }
  };
  const $ = selector => document.querySelector(selector);
  const STORAGE_KEYS = { active: STORAGE_PREFIX + 'slowka-active-language', letters: STORAGE_PREFIX + 'slowka-letter-check' };
  const REWARD_UI = { defs: $('#reward-definitions'), earned: $('#earned-rewards'), form: $('#reward-form'), modal: $('#reward-modal'), winModal: $('#reward-win-modal'), error: $('#reward-form-error'), name: $('#reward-name'), chance: $('#reward-chance'), winName: $('#reward-win-name'), winTitle: $('#reward-win-title'), confetti: $('#reward-confetti'), medal: $('.reward-medal') };
  let rewardDefinitions = readStoredArray(REWARD_DEFS_KEY);
  let earnedRewards = readStoredArray(REWARD_EARNED_KEY);
  let returnFocus = null;
  let activeDrawer = null;
  const MAX_PARTICLES = 520;
  const REWARD_CONFETTI_PALETTE = ['#ff4d6d','#ff9f1c','#ffe66d','#42e2b8','#36a2ff','#9b5de5','#f15bb5','#ffffff'];
  let rewardAnimationFrame = 0, rewardCelebrationId = 0, rewardCelebrationActive = false;
  let rewardConfettiParticles = [], rewardConfettiContext = null;
  const ui = {
    prompt: $('#prompt-word'), label: $('#prompt-label'), direction: $('#direction-label'), hint: $('#hint'),
    form: $('#answer-form'), answer: $('#answer'), check: $('#check-button'), feedback: $('#feedback'),
    diff: $('#diff'), reveal: $('#reveal-word'), revealText: $('#reveal-text'), diffMessage: $('#diff-message'), progress: $('#progress-label'),
    correct: $('#correct-count'), wrong: $('#wrong-count'), passes: $('#streak-count'), passUnit: $('#streak-unit'), accuracy: $('#accuracy-count'),
    reviewCount: $('#review-count'), reviewWord: $('#review-word'), reviewVerb: $('#review-verb'),
    reviewButton: $('#review-button'), reviewProgress: $('#review-progress'), reviewStatus: $('#review-status'),
    ignore: $('#ignore-diacritics'), ignoreLabel: $('#ignore-label'), letterCheck: $('#letter-check'),
    loadError: $('#load-error'), loadErrorText: $('#load-error span'), dictionaryStatus: $('#dictionary-status'), modeCaption: $('#mode-caption'),
    brandSub: $('#brand-sub'), unitCard: $('#unit-card'), unitOptions: $('#unit-options'), footerLanguage: $('#footer-language')
  };
  const contexts = Object.create(null);
  const dictionaryLoads = Object.create(null);
  let activeId = 'ola';
  let state = null;
  let liveTimer = null;
  let letterChecking = true;

  function makeContext(profile) {
    return {
      profile, words: [], wordsLoaded: false, dictionaryStatus: null, deck: [], current: null, mode: profile.defaultMode,
      direction: 'foreign-pl', unit: 1, units: { '1': { correct: 0, wrong: 0, passes: 0, review: [] } }, unitReviewDecks: Object.create(null),
      reviewMode: false, ignoreDiacritics: profile.defaultIgnoreDiacritics,
      locked: false, hasStartedDeck: false
    };
  }
  Object.keys(LANGUAGE_PROFILES).forEach(id => { contexts[id] = makeContext(LANGUAGE_PROFILES[id]); });

  function getUnitState(context = state) { if (!context.units[String(context.unit)]) context.units[String(context.unit)] = { correct: 0, wrong: 0, passes: 0, review: [] }; return context.units[String(context.unit)]; }
  function setUnitState(context, values) { const key = String(context.unit); context.units[key] = { ...getUnitState(context), ...values }; }
  Object.values(contexts).forEach(context => { ['correct','wrong','passes','review'].forEach(key => Object.defineProperty(context,key,{configurable:true,get(){return getUnitState(this)[key];},set(value){setUnitState(this,{[key]:value});}})); Object.defineProperty(context,'reviewDeck',{configurable:true,get(){return context.unitReviewDecks[String(context.unit)]||(context.unitReviewDecks[String(context.unit)]=[]);},set(value){context.unitReviewDecks[String(context.unit)]=value;}}); });
  function unitWords(context = state) { return context.words.filter(word => word.unit === context.unit); }
  function unitNumbers(context = state) { return context.wordsLoaded ? [...new Set(context.words.map(word => word.unit))].sort((a,b) => a-b) : []; }

  function readStoredArray(key) { try { const value = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(value) ? value : []; } catch { return []; } }
  function writeStoredArray(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }
  function safeGet(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function safeSet(key, value) {
    try { localStorage.setItem(key, value); } catch {}
  }
  function safeRemove(key) {
    try { localStorage.removeItem(key); } catch {}
  }
  function stateKey(id) { return STORAGE_PREFIX + 'slowka-' + id + '-v2'; }
  function validDirection(direction) { return direction === 'foreign-pl' || direction === 'pl-foreign'; }
  function validMode(mode) { return mode === 'foreign-pl' || mode === 'pl-foreign' || mode === 'mix'; }
  function safeCount(value) { return Number.isSafeInteger(value) && value >= 0 ? value : 0; }
  function plural(count, one, few, many) {
    if (count === 1) return one;
    const lastTwo = count % 100;
    const last = count % 10;
    return last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? few : many;
  }

  function migrateLegacyOla() {
    if (safeGet(stateKey('ola')) !== null || safeGet(STORAGE_PREFIX + 'slowka-en-pl-v1') === null) return;
    try {
      const old = JSON.parse(safeGet('slowka-en-pl-v1') || '{}') || {};
      const oldMode = safeGet(STORAGE_PREFIX + 'slowka-mode');
      const review = Array.isArray(old.review) ? old.review.filter(term => typeof term === 'string').map(term => ({ term, direction: 'foreign-pl' })) : [];
      const mode = oldMode === 'en-pl' ? 'foreign-pl' : oldMode === 'pl-en' ? 'pl-foreign' : 'mix';
      safeSet(stateKey('ola'), JSON.stringify({
        version: 3, unit: 1, units: { '1': { correct: safeCount(old.correct), wrong: safeCount(old.wrong), passes: 0, review } },
        mode, ignoreDiacritics: false
      }));
    } catch {}
    safeRemove(STORAGE_PREFIX + 'slowka-en-pl-v1');
    safeRemove(STORAGE_PREFIX + 'slowka-mode');
  }

  function restoreContext(context) {
    try {
      const raw = safeGet(stateKey(context.profile.id)), saved = raw ? JSON.parse(raw) : null;
      if (!saved) return;
      const cleanReview = review => Array.isArray(review) ? [...new Map(review.filter(item => item && typeof item.term === 'string' && validDirection(item.direction)).map(item => [item.term + '|' + item.direction, { term: item.term, direction: item.direction }])).values()] : [];
      if (saved.version === 3 && saved.units && typeof saved.units === 'object') {
        context.units = Object.create(null);
        Object.entries(saved.units).forEach(([number,item]) => { if (/^[1-9]\d*$/.test(number) && item && typeof item === 'object') context.units[number] = { correct:safeCount(item.correct), wrong:safeCount(item.wrong), passes:safeCount(item.passes), review:cleanReview(item.review) }; });
        context.unit = Number.isSafeInteger(saved.unit) && saved.unit > 0 ? saved.unit : 1;
      } else if (saved.version === 2) { context.unit = 1; context.units = { '1': { correct:safeCount(saved.correct), wrong:safeCount(saved.wrong), passes:safeCount(saved.passes), review:cleanReview(saved.review) } }; } else return;
      if (validMode(saved.mode)) context.mode = saved.mode;
      if (typeof saved.ignoreDiacritics === 'boolean') context.ignoreDiacritics = saved.ignoreDiacritics;
    } catch {}
  }

  function initializeUnits(context) {
    const numbers = unitNumbers(context);
    numbers.forEach(number => { if (!context.units[String(number)]) context.units[String(number)] = {correct:0,wrong:0,passes:0,review:[]}; });
    if (!numbers.includes(context.unit)) context.unit = numbers.includes(1) ? 1 : (numbers[0] || 1);
    Object.keys(context.units).forEach(key => { if (!numbers.includes(Number(key))) delete context.units[key]; }); return numbers;
  }
  function persist(context) { safeSet(stateKey(context.profile.id), JSON.stringify({version:3,unit:context.unit,units:context.units,mode:context.mode,ignoreDiacritics:context.ignoreDiacritics})); }
  function parseDictionary(text) {
    let currentUnit=1; const entries=[];
    for (const rawLine of text.split(/\r?\n/)) {
      const line=rawLine.trim(); if (!line) continue;
      const header=line.match(/^#\s*unit\s*:?\s*(\d+)/i);
      if (header) { const number=Number(header[1]); if (Number.isSafeInteger(number) && number>0) currentUnit=number; continue; }
      if (line.startsWith('#')) continue; const split=line.indexOf(';'); if (split<1) continue;
      const foreign=line.slice(0,split).trim(), polish=line.slice(split+1).split('|').map(value=>value.trim()).filter(Boolean);
      if (foreign && polish.length) entries.push({foreign,polish:[...new Set(polish)],unit:currentUnit});
    } return entries;
  }
  function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function getDictionary(profile) {
    if (dictionaryLoads[profile.id]) return dictionaryLoads[profile.id];
    dictionaryLoads[profile.id] = (async () => {
      if (window.location.protocol === 'file:') {
        return { words: parseDictionary(profile.embedded), status: 'local' };
      }
      try {
        const response = await fetch(profile.file + '?v=' + Date.now(), { cache: 'no-store' });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const words = parseDictionary(await response.text());
        if (!words.length) throw new Error('empty dictionary');
        return { words, status: 'loaded' };
      } catch {
        return { words: parseDictionary(profile.embedded), status: 'fallback' };
      }
    })();
    return dictionaryLoads[profile.id];
  }

  function renderLanguageButtons() {
    document.querySelectorAll('.language-option').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.language === activeId));
    });
  }

  function renderUnitOptions() {
    if (!state.wordsLoaded) return;
    const numbers=unitNumbers(state); ui.unitCard.hidden=numbers.length<=1; ui.unitOptions.replaceChildren();
    numbers.forEach(number=>{const button=document.createElement('button'),selected=number===state.unit;button.className='unit-option'+(selected?' selected':'');button.dataset.unit=String(number);button.type='button';button.setAttribute('aria-pressed',String(selected));button.textContent=number;button.addEventListener('click',()=>setUnit(number));ui.unitOptions.append(button);});
    const reset=$('#reset-streak-button');reset.textContent='Wyzeruj post\u0119py (dzia\u0142 '+state.unit+')';reset.title='Wyzeruje statystyki i powt\u00F3rki dzia\u0142u '+state.unit+'.';
  }
  function renderProfileLabels() {
    const profile = state.profile;
    ui.brandSub.textContent = profile.pair;
    renderFooter(state);
    document.title = 'Słówka — ' + profile.pair;
    ui.ignoreLabel.textContent = profile.ignoreLabel;
    ui.ignore.checked = state.ignoreDiacritics;
    document.querySelectorAll('.mode-option').forEach(button => {
      const mode = button.dataset.mode;
      const selected = mode === state.mode;
      button.classList.toggle('selected', selected);
      button.setAttribute('aria-pressed', String(selected));
      if (mode === 'foreign-pl') {
        button.innerHTML = '<span class="mode-code">' + profile.foreignCode + '</span><span class="mode-arrow">→</span><span class="mode-code">PL</span><span class="mode-check" aria-hidden="true">✓</span>';
      } else if (mode === 'pl-foreign') {
        button.innerHTML = '<span class="mode-code">PL</span><span class="mode-arrow">→</span><span class="mode-code">' + profile.foreignCode + '</span><span class="mode-check" aria-hidden="true">✓</span>';
      } else {
        button.innerHTML = '<span class="mode-label">MIX</span><span class="mode-check" aria-hidden="true">✓</span>';
      }
    });
    ui.modeCaption.textContent = state.mode === 'foreign-pl'
      ? profile.foreignNameLower[0].toUpperCase() + profile.foreignNameLower.slice(1) + ' na ' + profile.polishNameLower
      : state.mode === 'pl-foreign'
        ? profile.polishNameLower[0].toUpperCase() + profile.polishNameLower.slice(1) + ' na ' + profile.foreignNameLower
        : 'Losowy kierunek — MIX';
  }

  function renderDirection() {
    const profile = state.profile;
    const foreignToPolish = state.direction === 'foreign-pl';
    const from = foreignToPolish ? profile.foreignName : profile.polishName;
    const to = foreignToPolish ? profile.polishName : profile.foreignName;
    ui.label.textContent = 'PRZETŁUMACZ NA ' + to;
    ui.direction.innerHTML = from + ' <span>→</span> ' + to;
    return foreignToPolish;
  }

  function renderPassCount() {
    const count = state.passes;
    ui.passes.textContent = count;
    ui.passUnit.textContent = ' ' + plural(count, 'zestaw', 'zestawy', 'zestawów');
  }

  function updateStats() {
    ui.correct.textContent = state.correct;
    ui.wrong.textContent = state.wrong;
    renderPassCount();
    const total = state.correct + state.wrong;
    ui.accuracy.textContent = total ? Math.round(state.correct / total * 100) + '%' : '—';
  }

  function renderFooter(context = state) {
    const numbers = unitNumbers(context);
    const language = context.profile.id === 'ola' ? 'angielski' : 'niemiecki';
    const suffix = numbers.length > 1 ? ' \u00B7 dzia\u0142 ' + context.unit + ' z ' + numbers.length : '';
    ui.footerLanguage.textContent = language + ' \u2192 polski' + suffix;
  }
  function renderDictionaryStatus(context) {
    if (!context.wordsLoaded) return;
    renderFooter(context);
    const count = unitWords(context).length, noun = plural(count, 'słówko', 'słówka', 'słówek');
    const numbers = unitNumbers(context);
    const suffix = numbers.length > 1 ? ' · dział ' + context.unit + ' z ' + numbers.length : '';
    if (context.dictionaryStatus === 'local') { ui.dictionaryStatus.textContent = 'Tryb lokalny (file://) · słownik wbudowany · ' + count + ' ' + noun + suffix; ui.loadError.hidden = true; }
    else if (context.dictionaryStatus === 'fallback') { ui.dictionaryStatus.textContent = 'Tryb awaryjny · słownik wbudowany · ' + count + ' ' + noun + suffix; ui.loadErrorText.textContent = 'Nie udało się wczytać pliku ' + context.profile.file + '; używam słownika wbudowanego.'; ui.loadError.hidden = false; }
    else { ui.dictionaryStatus.textContent = count + ' ' + noun + ' w bazie' + suffix; ui.loadError.hidden = true; }
  }
  function renderReview() {
    const count = state.review.length;
    ui.reviewCount.textContent = count;
    ui.reviewWord.textContent = plural(count, 'słówko', 'słówka', 'słówek');
    ui.reviewVerb.textContent = plural(count, 'czeka', 'czekają', 'czeka');
    ui.reviewButton.disabled = count === 0;
    ui.reviewProgress.style.width = count ? Math.min(100, count / Math.max(1, unitWords().length) * 100) + '%' : '0%';
    ui.reviewStatus.textContent = count
      ? 'Słówka z błędnymi odpowiedziami czekają na powtórkę.'
      : 'Twoja kolejka powtórek jest pusta.';
  }

  function clearReveal() {
    ui.reveal.hidden = true;
    ui.revealText.replaceChildren();
  }

  function nextWord() {
    const activeWords = unitWords();
    if (!activeWords.length) return;
    clearReveal();
    if (state.reviewMode) {
      state.reviewDeck = state.reviewDeck.filter(item => state.review.some(entry => entry.term === item.term && entry.direction === item.direction));
      if (!state.reviewDeck.length) state.reviewDeck = shuffle(state.review);
      if (!state.reviewDeck.length) state.reviewMode = false;
    }
    let word;
    let reviewEntry = null;
    if (state.reviewMode) {
      reviewEntry = state.reviewDeck.pop();
      word = activeWords.find(item => item.foreign === reviewEntry.term);
      if (!word) { state.review = state.review.filter(item => item.term !== reviewEntry.term); persist(state); renderReview(); return nextWord(); }
      state.direction = reviewEntry.direction;
    } else {
      if (!state.deck.length) {
        if (state.hasStartedDeck) {
          state.passes++;
          persist(state);
          updateStats();
        }
        state.deck = shuffle(activeWords);
        state.hasStartedDeck = true;
      }
      word = state.deck.pop();
      state.direction = state.mode === 'mix'
        ? (Math.random() < .5 ? 'foreign-pl' : 'pl-foreign')
        : state.mode;
    }
    state.current = word;
    state.currentReviewEntry = reviewEntry;
    state.locked = false;
    const foreignToPolish = renderDirection();
    ui.prompt.textContent = foreignToPolish ? word.foreign : word.polish[0];
    ui.prompt.classList.toggle('long-prompt', ui.prompt.textContent.length > 28);
    ui.hint.textContent = 'Wpisz tłumaczenie i naciśnij Enter';
    ui.progress.textContent = state.reviewMode
      ? 'POWTÓRKI · ' + (state.reviewDeck.length + 1) + ' POZOSTAŁO'
      : activeWords.length + (activeWords.length === 1 ? ' SŁÓWKO W SESJI' : ' SŁÓWEK W SESJI');
    ui.answer.value = '';
    ui.diff.replaceChildren();
    ui.diffMessage.textContent = '';
    ui.feedback.textContent = '';
    ui.feedback.className = 'feedback';
    ui.check.innerHTML = 'Sprawdź <span aria-hidden="true">↗</span>';
    ui.answer.disabled = false;
    ui.check.disabled = false;
    ui.check.removeAttribute('aria-disabled');
    if (!activeDrawer) ui.answer.focus({ preventScroll: true });
  }

  function answerLocale() {
    return state.direction === 'foreign-pl' ? 'pl-PL' : state.profile.foreignLocale;
  }

  function normalizeDetailed(text, locale) {
    const chars = [], original = [];
    for (const sourceChar of Array.from(String(text).trim())) {
      let normalized = sourceChar.toLocaleLowerCase(locale);
      if (ui.ignore.checked) {
        if (locale === 'de-DE') {
          normalized = normalized.replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss');
        } else {
          normalized = normalized.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l');
        }
      }
      for (const char of Array.from(normalized)) {
        chars.push(char);
        original.push(sourceChar);
      }
    }
    return { chars, original };
  }

  function align(inputText, targetText) {
    const locale = answerLocale();
    const inputDetail = normalizeDetailed(inputText, locale), targetDetail = normalizeDetailed(targetText, locale);
    const input = inputDetail.chars, target = targetDetail.chars;
    const rows = Array.from({ length: input.length + 1 }, () => Array(target.length + 1).fill(0));
    const back = Array.from({ length: input.length + 1 }, () => Array(target.length + 1).fill(''));
    for (let i = 0; i <= input.length; i++) { rows[i][0] = i; if (i) back[i][0] = 'extra'; }
    for (let j = 0; j <= target.length; j++) { rows[0][j] = j; if (j) back[0][j] = 'missing'; }
    for (let i = 1; i <= input.length; i++) for (let j = 1; j <= target.length; j++) {
      const same = input[i - 1] === target[j - 1];
      const choices = [
        [rows[i - 1][j - 1] + (same ? 0 : 1), same ? 'match' : 'wrong'],
        [rows[i][j - 1] + 1, 'missing'], [rows[i - 1][j] + 1, 'extra']
      ].sort((a, b) => a[0] - b[0]);
      rows[i][j] = choices[0][0];
      back[i][j] = choices[0][1];
    }
    const cells = [];
    let i = input.length, j = target.length;
    while (i || j) {
      const op = back[i][j];
      if (op === 'match' || op === 'wrong') { cells.push({ char: inputDetail.original[i - 1], op, expected: targetDetail.original[j - 1] }); i--; j--; }
      else if (op === 'missing') { cells.push({ char: '', op, expected: targetDetail.original[j - 1] }); j--; }
      else { cells.push({ char: inputDetail.original[i - 1], op: 'extra' }); i--; }
    }
    return { cells: cells.reverse(), distance: rows[input.length][target.length] };
  }

  function bestAlignment(value, answers) {
    return answers.map(answer => ({ answer, result: align(value, answer) })).sort((a, b) => a.result.distance - b.result.distance)[0];
  }

  function paintDiff(result) {
    ui.diff.replaceChildren();
    for (const item of result.cells) {
      const cell = document.createElement('span');
      cell.className = 'diff-cell ' + (item.op === 'match' ? '' : item.op === 'wrong' ? 'error' : item.op);
      cell.textContent = item.char || (item.op === 'missing' ? ' ' : '');
      if (item.op === 'missing') cell.setAttribute('aria-label', 'brak ' + item.expected);
      ui.diff.append(cell);
    }
    if (!result.distance) ui.diffMessage.textContent = 'Wszystkie litery są zgodne.';
    else {
      const index = result.cells.findIndex(item => item.op !== 'match');
      const item = result.cells[index], pos = index + 1;
      if (item.op === 'missing') ui.diffMessage.textContent = 'Brakuje litery na pozycji ' + pos + ': \'' + item.expected + '\'';
      else if (item.op === 'extra') ui.diffMessage.textContent = 'Nadmiarowy znak na pozycji ' + pos + ': \'' + item.char + '\'';
      else ui.diffMessage.textContent = 'Błąd na pozycji ' + pos + ': wpisano \'' + item.char + '\', oczekiwano \'' + item.expected + '\'';
    }
  }

  function expectedAnswers() {
    return state.direction === 'foreign-pl' ? state.current.polish : [state.current.foreign];
  }

  function addReviewEntry(term, direction) {
    if (!state.review.some(item => item.term === term && item.direction === direction)) {
      state.review.push({ term, direction });
    }
  }

  function removeReviewEntry(term, direction) {
    state.review = state.review.filter(item => item.term !== term || item.direction !== direction);
    state.reviewDeck = state.reviewDeck.filter(item => item.term !== term || item.direction !== direction);
  }

  function checkAnswer() {
    if (state.locked || !state.current) return;
    const value = ui.answer.value.trim();
    if (!value) {
      ui.feedback.textContent = 'Wpisz odpowiedź, aby sprawdzić.';
      ui.feedback.className = 'feedback bad';
      clearReveal();
      ui.answer.focus();
      return;
    }
    const candidate = bestAlignment(value, expectedAnswers());
    paintDiff(candidate.result);
    const isCorrect = candidate.result.distance === 0;
    ui.revealText.textContent = candidate.answer;
    ui.reveal.hidden = false;
    state.locked = true;
    if (isCorrect) {
      state.correct++;
      ui.feedback.textContent = 'Świetnie! Odpowiedź jest poprawna.';
      ui.feedback.className = 'feedback good';
      if (state.currentReviewEntry) removeReviewEntry(state.currentReviewEntry.term, state.currentReviewEntry.direction);
    } else {
      state.wrong++;
      ui.feedback.textContent = 'Jeszcze nie.';
      ui.feedback.className = 'feedback bad';
      if (!state.reviewMode) addReviewEntry(state.current.foreign, state.direction);
    }
    persist(state);
    updateStats();
    renderReview();
    if (isCorrect) drawReward();
    ui.check.innerHTML = 'Następne <span aria-hidden="true">→</span>';
    ui.answer.disabled = true;
  }

  function setMode(mode) {
    if (!validMode(mode)) return;
    state.mode = mode;
    state.reviewMode = false;
    persist(state);
    renderProfileLabels();
    if (state.wordsLoaded) nextWord();
    if (activeDrawer === 'left') document.querySelector('.mode-option.selected')?.focus({preventScroll:true});
  }

  async function activateLanguage(id) {
    if (!LANGUAGE_PROFILES[id]) return;
    if (state) persist(state);
    activeId = id;
    state = contexts[id];
    safeSet(STORAGE_KEYS.active, id);
    renderLanguageButtons();
    renderProfileLabels();
    updateStats();
    if (state.wordsLoaded) {
      renderUnitOptions();
      renderDictionaryStatus(state);
      state.deck = shuffle(unitWords());
      state.current = null;
      state.reviewMode = false;
      nextWord();
      renderReview();
      return;
    }
    ui.prompt.textContent = 'Wczytywanie…';
    const result = await getDictionary(state.profile);
    if (activeId !== id) return;
    state.words = result.words;
    state.wordsLoaded = true;
    state.dictionaryStatus = result.status;
    initializeUnits(state);
    renderUnitOptions();
    state.deck = shuffle(unitWords());
    state.hasStartedDeck = true;
    renderDictionaryStatus(state);
    state.reviewMode = false;
    persist(state);
    nextWord();
    updateStats();
    renderReview();
  }

  function setUnit(number) {
    const numbers=[...new Set(state.words.map(word=>word.unit))];if(!numbers.includes(number)||number===state.unit)return;
    persist(state);state.unit=number;state.current=null;state.locked=false;state.reviewMode=false;state.reviewDeck=[];state.deck=shuffle(unitWords());state.hasStartedDeck=true;
    renderUnitOptions();renderDictionaryStatus(state);nextWord();if(activeDrawer==='left')ui.unitOptions.querySelector('.unit-option.selected')?.focus({preventScroll:true});updateStats();renderReview();persist(state);
  }
  function resetActiveLanguage() {
    if (!window.confirm('Wyzerować serię i statystyki działu ' + state.unit + '?')) return;
    state.correct = 0;
    state.wrong = 0;
    state.passes = 0;
    state.review = [];
    state.reviewDeck = [];
    state.reviewMode = false;
    persist(state);
    updateStats();
    renderReview();
  }

  function clearAllProgress() {
    if (!window.confirm('Wyczy\u015Bci\u0107 wszystkie post\u0119py (cache) obu j\u0119zyk\u00F3w?')) return;
    Object.keys(LANGUAGE_PROFILES).forEach(id => {
      const context = contexts[id], profile = context.profile;
      context.unit = 1;
      safeRemove(stateKey(id));
      Object.keys(context.units).forEach(number => { context.units[number] = { correct: 0, wrong: 0, passes: 0, review: [] }; context.unitReviewDecks[number] = []; }); context.mode = profile.defaultMode;
      context.ignoreDiacritics = profile.defaultIgnoreDiacritics; context.reviewMode = false;
      persist(context);
    });
    safeRemove(STORAGE_KEYS.active); safeRemove(STORAGE_KEYS.letters); safeRemove(THEME_KEY);
    activeId = 'ola'; state = contexts.ola; safeSet(STORAGE_KEYS.active, activeId); renderLanguageButtons();
    setLetterChecking(true);
    if (state.wordsLoaded) {
      renderUnitOptions(); renderDictionaryStatus(state);
      state.deck = shuffle(unitWords());
      state.hasStartedDeck = true;
      state.current = null;
      renderProfileLabels();
      nextWord();
    }
    updateStats();
    renderReview();
  }

  function setLetterChecking(value) {
    letterChecking = Boolean(value);
    ui.letterCheck.checked = letterChecking;
    safeSet(STORAGE_KEYS.letters, letterChecking ? 'on' : 'off');
    if (!letterChecking) {
      clearTimeout(liveTimer);
      ui.diff.replaceChildren();
      ui.diffMessage.textContent = '';
    }
  }


  function rewardMedal(value) { return value === 'silver' || value === 'bronze' ? value : 'gold'; }
  function rewardMedalTitle(value) { return value === 'silver' ? 'SREBRNA NAGRODA' : value === 'bronze' ? 'BR\u0104ZOWA NAGRODA' : 'Z\u0141OTA NAGRODA'; }
  function formatRewardChance(value) { return String(Number(Number(value).toFixed(3))).replace('.', ',') + '%'; }
  function rewardChanceTotal(rewards) { return rewards.reduce((sum,item)=>sum+(Number(item.chance)||0),0); }
  function appendRewardMedal(parent, value) {
    const icon = document.createElement('span'); icon.className = 'medal-mini'; icon.dataset.medal = rewardMedal(value); icon.setAttribute('aria-hidden', 'true');
    icon.append(document.createElement('i')); parent.append(icon);
  }
  function renderRewardLists() {
    REWARD_UI.defs.replaceChildren();
    rewardDefinitions.forEach((reward, index) => {
      const row=document.createElement('div'); row.className='reward-row';
      const label=document.createElement('span'); label.className='reward-row-name'; appendRewardMedal(label,reward.medal); label.append(document.createTextNode(reward.name));
      const chance=document.createElement('span'); chance.className='reward-chance'; chance.textContent=formatRewardChance(reward.chance);
      const remove=document.createElement('button'); remove.type='button'; remove.className='reward-remove'; remove.textContent='\u00D7'; remove.setAttribute('aria-label','Usu\u0144 nagrod\u0119 '+reward.name);
      remove.addEventListener('click',()=>{rewardDefinitions.splice(index,1);writeStoredArray(REWARD_DEFS_KEY,rewardDefinitions);renderRewardLists();});
      row.append(label,chance,remove); REWARD_UI.defs.append(row);
    });
    REWARD_UI.earned.replaceChildren();
    $('#earned-count').textContent = earnedRewards.length;
    if (!earnedRewards.length) { const empty=document.createElement('p'); empty.className='reward-empty'; empty.textContent='Brak nagr\u00F3d \u2014 zbieraj dalej'; REWARD_UI.earned.append(empty); return; }
    earnedRewards.forEach((reward,index)=>{
      const row=document.createElement('div');row.className='earned-row';
      const info=document.createElement('span');info.className='earned-info';appendRewardMedal(info,reward.medal);info.append(document.createTextNode(reward.name+' \u00B7 '+reward.date));
      const use=document.createElement('button');use.type='button';use.className='outline-button reward-use';use.textContent='Wykorzystaj';
      use.addEventListener('click',()=>{earnedRewards.splice(index,1);writeStoredArray(REWARD_EARNED_KEY,earnedRewards);renderRewardLists();});
      row.append(info,use);REWARD_UI.earned.append(row);
    });
  }

  function stopRewardCelebration() {
    rewardCelebrationId++;
    rewardCelebrationActive = false;
    if (rewardAnimationFrame) cancelAnimationFrame(rewardAnimationFrame);
    rewardAnimationFrame = 0;
    rewardConfettiParticles.length = 0;
    if (rewardConfettiContext && REWARD_UI.confetti) {
      rewardConfettiContext.setTransform(1, 0, 0, 1, 0, 0);
      rewardConfettiContext.clearRect(0, 0, REWARD_UI.confetti.width, REWARD_UI.confetti.height);
    }
    rewardConfettiContext = null;
    if (REWARD_UI.medal) REWARD_UI.medal.classList.remove('play');
  }
  function startRewardCelebration(medalTier = 'gold') {
    stopRewardCelebration();
    const canvas = REWARD_UI.confetti, medal = REWARD_UI.medal;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canvas || reducedMotion) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const width = Math.max(1, window.innerWidth), height = Math.max(1, window.innerHeight);
    const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    rewardConfettiContext = context;
    rewardConfettiParticles = [];
    function addBurst(originY, amount, power) {
      const available = Math.max(0, MAX_PARTICLES - rewardConfettiParticles.length);
      const count = Math.min(amount, available);
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI + Math.random() * Math.PI;
        const speed = power * (.35 + Math.random() * .65);
        rewardConfettiParticles.push({
          x: width * .5, y: originY,
          vx: Math.cos(angle) * speed + (Math.random() * 4 - 2),
          vy: Math.sin(angle) * speed,
          size: 5 + Math.random() * 6,
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() * 18) - 9,
          life: 1.7 + Math.random() * 1.3,
          age: 0,
          color: REWARD_CONFETTI_PALETTE[(Math.random() * REWARD_CONFETTI_PALETTE.length) | 0]
        });
      }
    }
    const burstAmounts = medalTier === 'silver' ? [220,160] : medalTier === 'bronze' ? [150,110] : [300,220];
    addBurst(height * .8, burstAmounts[0], 520);
    addBurst(height * .52, burstAmounts[1], 350);
    if (medal) {
      medal.classList.remove('play');
      void medal.getBoundingClientRect();
      medal.classList.add('play');
    }
    rewardCelebrationActive = true;
    const runId = rewardCelebrationId;
    let started = performance.now(), lastTime = started;
    function tick(now) {
      if (runId !== rewardCelebrationId || !rewardCelebrationActive) return;
      const currentFrame = rewardAnimationFrame;
      rewardAnimationFrame = 0;
      const elapsed = now - started;
      const dt = Math.min(.04, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      context.clearRect(0, 0, width, height);
      for (let i = rewardConfettiParticles.length - 1; i >= 0; i--) {
        const particle = rewardConfettiParticles[i];
        particle.age += dt;
        if (particle.age >= particle.life || particle.y > height + 24 || particle.y < -24 || particle.x < -24 || particle.x > width + 24) {
          rewardConfettiParticles.splice(i, 1);
          continue;
        }
        particle.vy += 540 * dt;
        particle.vx *= .999;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.rotation += particle.spin * dt;
        context.globalAlpha = Math.min(1, (particle.life - particle.age) * 1.2);
        context.fillStyle = particle.color;
        context.save();
        context.translate(particle.x, particle.y);
        context.rotate(particle.rotation);
        context.fillRect(-particle.size / 2, -particle.size * .3, particle.size, particle.size * .62);
        context.restore();
      }
      context.globalAlpha = 1;
      if (elapsed >= 3000 || rewardConfettiParticles.length === 0) {
        rewardCelebrationActive = false;
        rewardConfettiParticles.length = 0;
        context.clearRect(0, 0, width, height);
        cancelAnimationFrame(currentFrame);
        return;
      }
      rewardAnimationFrame = requestAnimationFrame(tick);
    }
    rewardAnimationFrame = requestAnimationFrame(tick);
  }

  function closeRewardModal() { if (REWARD_UI.winModal.hidden) return; stopRewardCelebration(); REWARD_UI.winModal.hidden=true; if(returnFocus&&returnFocus.isConnected)returnFocus.focus({preventScroll:true}); }
  function drawReward() {
    const total=rewardChanceTotal(rewardDefinitions); if (!total) return;
    if (Math.random()*100>=total) return;
    let roll=Math.random()*total, selected=rewardDefinitions[rewardDefinitions.length-1];
    for (const reward of rewardDefinitions) { if (roll<reward.chance) { selected=reward; break; } roll-=reward.chance; }
    const now=new Date(),date=String(now.getDate()).padStart(2,'0')+'.'+String(now.getMonth()+1).padStart(2,'0');
    const medal=rewardMedal(selected.medal);
    earnedRewards.push({id:Date.now()+'-'+Math.random().toString(36).slice(2),name:selected.name,date,medal});
    writeStoredArray(REWARD_EARNED_KEY,earnedRewards);renderRewardLists();
    closeDrawer(false);returnFocus=ui.check;REWARD_UI.winName.textContent=selected.name;REWARD_UI.winTitle.textContent=rewardMedalTitle(medal);REWARD_UI.medal.dataset.medal=medal;REWARD_UI.winModal.hidden=false;startRewardCelebration(medal);$('#reward-win-ok').focus();
  }
  function openRewardModal() { REWARD_UI.error.textContent='';REWARD_UI.form.reset();REWARD_UI.modal.hidden=false;REWARD_UI.name.focus(); }
  function closeRewardForm() { REWARD_UI.modal.hidden=true;$('#add-reward-button').focus(); }
  function submitRewardDefinition(event) {
    event.preventDefault();REWARD_UI.error.textContent='';
    const name=REWARD_UI.name.value.trim(),chanceText=REWARD_UI.chance.value.trim();
    const decimalMatch=/^(?:\d+(?:[.,]\d{0,3})?|[.,]\d{1,3})$/.test(chanceText);
    const parsedChance=decimalMatch?Number(chanceText.replace(',','.')):NaN;
    if(!name||name.length>60||!chanceText||!Number.isFinite(parsedChance)||parsedChance<0.001||parsedChance>100){REWARD_UI.error.textContent='Uzupe\u0142nij nazw\u0119 i szans\u0119 (0,001-100%).';return;}
    const chance=Math.round(parsedChance*1000)/1000;
    const existingTotal=rewardChanceTotal(rewardDefinitions);
    const total=Math.round((existingTotal+chance)*1000)/1000;
    if(total-100>0.0005){REWARD_UI.error.textContent='Suma szans to '+formatRewardChance(total)+' \u2014 maksimum 100%';return;}
    const selectedMedal=REWARD_UI.form.querySelector('input[name="reward-medal"]:checked');
    rewardDefinitions.push({name,chance,medal:rewardMedal(selectedMedal&&selectedMedal.value)});writeStoredArray(REWARD_DEFS_KEY,rewardDefinitions);renderRewardLists();closeRewardForm();
  }
  const drawers={left:$('#left-drawer'),right:$('#right-drawer')};
  const triggers={left:$('#left-panel-toggle'),right:$('#right-panel-toggle')};
  function closeDrawer(restore=true) { if(!activeDrawer)return;const side=activeDrawer;activeDrawer=null;drawers[side].classList.remove('open');drawers[side].setAttribute('aria-hidden','true');drawers[side].inert=true;$('#panel-backdrop').hidden=true;$('.app-shell').classList.remove('drawer-open');triggers[side].setAttribute('aria-expanded','false');if(restore)triggers[side].focus({preventScroll:true}); }
  function openDrawer(side) { if(activeDrawer===side){closeDrawer();return;} if(activeDrawer)closeDrawer(false);activeDrawer=side;$('#panel-backdrop').hidden=false;$('.app-shell').classList.add('drawer-open');drawers[side].classList.add('open');drawers[side].setAttribute('aria-hidden','false');drawers[side].inert=false;triggers[side].setAttribute('aria-expanded','true');const focusTarget=drawers[side].querySelector('[data-panel-focus]')||drawers[side].querySelector('button');if(focusTarget)focusTarget.focus({preventScroll:true}); }
  Object.entries(triggers).forEach(([side,button])=>button.addEventListener('click',()=>openDrawer(side)));
  $('#panel-backdrop').addEventListener('click',()=>closeDrawer());
  document.addEventListener('keydown',event=>{if(event.key!=='Escape')return;if(!REWARD_UI.winModal.hidden){closeRewardModal();return;}if(!REWARD_UI.modal.hidden){closeRewardForm();return;}if(activeDrawer)closeDrawer();});
  $('#add-reward-button').addEventListener('click',openRewardModal);$('#reward-cancel').addEventListener('click',closeRewardForm);$('#reward-form').addEventListener('submit',submitRewardDefinition);
  $('#reward-modal').addEventListener('click',event=>{if(event.target===REWARD_UI.modal)closeRewardForm();});
  $('#reward-win-ok').addEventListener('click',closeRewardModal);
  $('#reward-win-modal').addEventListener('click',event=>{if(event.target===REWARD_UI.winModal)closeRewardModal();});
  renderRewardLists();

  ui.form.addEventListener('submit', event => {
    event.preventDefault();
    if (state.locked) nextWord();
    else checkAnswer();
  });
  $('#skip-button').addEventListener('click', () => nextWord());
  document.querySelectorAll('.mode-option').forEach(button => button.addEventListener('click', () => setMode(button.dataset.mode)));
  document.querySelectorAll('.language-option').forEach(button => button.addEventListener('click', () => { activateLanguage(button.dataset.language); closeDrawer(); }));
  ui.reviewButton.addEventListener('click', () => {
    if (!state.review.length) return;
    state.reviewMode = true;
    state.reviewDeck = shuffle(state.review);
    nextWord();
  });
  $('#retry-button').addEventListener('click', () => {
    delete dictionaryLoads[activeId];
    state.wordsLoaded = false;
    activateLanguage(activeId);
  });
  $('#clear-progress-button').addEventListener('click', clearAllProgress);
  $('#reset-streak-button').addEventListener('click', resetActiveLanguage);
  ui.ignore.addEventListener('change', () => {
    state.ignoreDiacritics = ui.ignore.checked;
    persist(state);
    if (ui.answer.value && !state.locked) paintDiff(bestAlignment(ui.answer.value, expectedAnswers()).result);
  });
  ui.letterCheck.addEventListener('change', () => {
    setLetterChecking(ui.letterCheck.checked);
  });
  ui.answer.addEventListener('input', () => {
    clearTimeout(liveTimer);
    if (!letterChecking) {
      ui.diff.replaceChildren();
      ui.diffMessage.textContent = '';
      return;
    }
    liveTimer = setTimeout(() => {
      if (!letterChecking || !ui.answer.value || !state.current || state.locked) {
        ui.diff.replaceChildren();
        ui.diffMessage.textContent = '';
        return;
      }
      paintDiff(bestAlignment(ui.answer.value, expectedAnswers()).result);
    }, 250);
  });

  const themeButton = $('#theme-toggle');
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    $('#theme-icon').textContent = theme === 'dark' ? '\u2600' : '\u263E';
    themeButton.setAttribute('aria-label', theme === 'dark' ? 'W\u0142\u0105cz jasny motyw' : 'W\u0142\u0105cz ciemny motyw');
  }
  let theme = safeGet(THEME_KEY);
  if (theme !== 'dark' && theme !== 'light') {
    theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  applyTheme(theme);
  themeButton.addEventListener('click', () => {
    theme = (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark' ? 'light' : 'dark';
    applyTheme(theme);
    safeSet(THEME_KEY, theme);
  });

  const paletteOptions = [...document.querySelectorAll('[data-palette-choice]')];
  const validPalettes = ['default', 'papier', 'kreda', 'fiszki', 'marker', 'biblioteka'];
  function applyPalette(palette, save = false) {
    const selected = validPalettes.includes(palette) ? palette : 'default';
    document.documentElement.dataset.palette = selected;
    paletteOptions.forEach(option => option.setAttribute('aria-pressed', String(option.dataset.paletteChoice === selected)));
    if (save) safeSet(PALETTE_KEY, selected);
  }
  applyPalette(safeGet(PALETTE_KEY));
  paletteOptions.forEach(option => option.addEventListener('click', () => applyPalette(option.dataset.paletteChoice, true)));

  migrateLegacyOla();
  Object.values(contexts).forEach(restoreContext);
  activeId = safeGet(STORAGE_KEYS.active) === 'maly' ? 'maly' : 'ola';
  state = contexts[activeId];
  letterChecking = safeGet(STORAGE_KEYS.letters) !== 'off';
  ui.letterCheck.checked = letterChecking;
  renderLanguageButtons();
  renderProfileLabels();
  updateStats();
  activateLanguage(activeId);
})();
