/* ==========================================================================
   صفحة مكتب المحاماة — المنطق
   كل النصوص في قسم «المحتوى» بالأسفل. لا تحتاج تعديل أي شيء آخر لتغيير الكلام.
   الترتيب: المحتوى، ثم عناصر الصفحة، ثم العرض والتنقل، ثم الأحداث.
   ========================================================================== */

/* ==========================================================================
   ١) المحتوى — عدّل من هنا فقط
   ========================================================================== */

/* الفصول: كل فصل له رقم واسم ومشهد أو أكثر.
   h = العنوان، p = السطر التوضيحي، view = شكل خاص (خطوات / خدمات). */
const CHAPTERS = [
  {
    id: 'open', no: '01', title: 'الملف',
    beats: [
      { h: 'الملف يُقرأ قبل أن يُشرح.', p: 'نستمع للواقعة كاملة، ثم نقرأ المستندات كما وصلت. الرأي يأتي بعد ذلك، لا قبله.' },
      { h: 'الوضوح قبل الطمأنة.', p: 'نشرح ما يمكن عمله وما لا يمكن، والإجراءات المتاحة، قبل أن تقرر أنت.' }
    ]
  },
  {
    id: 'who', no: '02', title: 'من يعمل على الملف',
    beats: [
      { h: 'الأستاذ عبد العزيز مصطفى بركات.', p: 'محامٍ في الغردقة. ليسانس الحقوق، جامعة الزقازيق، 2020.' },
      { h: 'مكاتب محاماة، ثم مكتب خاص.', p: 'عمل في مكاتب محاماة قبل أن يبدأ مكتبه في الغردقة.' },
      { h: 'العمل يجري عن بعد.', p: 'الاستشارة عبر واتساب أو مكالمة أو فيديو. لا يوجد عنوان يُزار.' }
    ]
  },
  {
    id: 'how', no: '03', title: 'كيف يمشي الملف',
    beats: [
      { h: 'ثلاث خطوات، بهذا الترتيب.', p: 'اسحب لترى ما يحدث في كل خطوة.', view: 'steps' }
    ]
  },
  {
    id: 'work', no: '04', title: 'ما نتولاه',
    beats: [
      { h: 'ثمانية أبواب عمل.', p: 'اضغط على البند لتعرف ما يشمله.', view: 'work' }
    ]
  },
  {
    id: 'company', no: '05', title: 'الشركات',
    beats: [
      { h: 'الشركة تحتاج رأياً قبل أن تحتاج دعوى.', p: 'مراجعة العقد قبل التوقيع تسبق النزاع بخطوة، وتوفّر على الشركة ملفاً مفتوحاً.' },
      { h: 'الأتعاب تُحدد بعد معرفة حجم العمل.', p: 'نطاق الشركة، عدد العقود، وطبيعة الملفات. ثم يُتفق على أتعاب شهرية.' }
    ]
  },
  {
    id: 'close', no: '06', title: 'الاستشارة',
    beats: [
      { h: 'ابدأ برسالة قصيرة.', p: 'اكتب ما حدث في سطرين، وأرفق المستندات إن وجدت، وحدد ما تريد الوصول إليه.' },
      { h: 'لا نعد بنتيجة.', p: 'النتيجة تحددها الوقائع والمستندات والقضاء. الاستشارة مدفوعة، والأتعاب تُتفق قبل البدء.' }
    ]
  }
];

/* خطوات الملف: تظهر في الفصل الثالث. */
const STEPS = [
  { t: 'نسمع الواقعة', d: 'ما حدث، بترتيب، ومن الطرف الآخر، وما تريد الوصول إليه.' },
  { t: 'نراجع المستندات', d: 'العقد أو الإنذار أو المحضر أو الحكم. ونحدد ما ينقص قبل أن نكمل.' },
  { t: 'نوضح الإجراءات', d: 'ما يمكن عمله، ومدته، وما يتطلبه. ثم تتفق على الخطوة التالية.' }
];

/* الخدمات: تظهر في الفصل الرابع. لا تُذكر أسعار هنا. */
const SERVICES = [
  { t: 'الاستشارات القانونية أونلاين', d: 'رأي قانوني بعد قراءة المستندات، عبر رسالة مكتوبة أو مكالمة أو فيديو.' },
  { t: 'العقود ومراجعة الاتفاقيات', d: 'صياغة العقد من أوله، أو مراجعة عقد قائم قبل التوقيع، والتوثيق عند الحاجة.' },
  { t: 'الاستشارة القانونية للشركات', d: 'متابعة شهرية بعقد: العقود، عقود العمل، والمواقف اليومية قبل أن تصبح نزاعاً.' },
  { t: 'الجنح', d: 'التبديد بأنواعه، محاضر الضرب، السرقة.' },
  { t: 'الجنايات', d: 'قضايا المخدرات والسلاح.' },
  { t: 'المدني', d: 'دعاوى الريع، الفرز والتجنيب، والمنازعات المدنية.' },
  { t: 'التنفيذ', d: 'متابعة إجراءات تنفيذ الأحكام.' },
  { t: 'الأحوال الشخصية والميراث', d: 'قضايا الأسرة والأحوال الشخصية، ومسائل المواريث.' }
];

/* صفحات الموقع الأخرى: تظهر روابطها في المشهد الأخير. */
const PAGES = [
  { t: 'حاسبة المواريث', href: 'https://abdelaziz-barakat-lawyer.github.io/inheritance-calculator.html' },
  { t: 'مواعيد الطعن', href: 'https://abdelaziz-barakat-lawyer.github.io/appeal-deadlines.html' },
  { t: 'الرسوم القضائية', href: 'https://abdelaziz-barakat-lawyer.github.io/court-fees.html' },
  { t: 'قضايا الجنح', href: 'https://abdelaziz-barakat-lawyer.github.io/misdemeanors.html' }
];

/* بيانات التواصل. */
const CONTACT = [
  { t: 'واتساب المكتب', href: 'https://wa.me/201102029184' },
  { t: '011 0202 9184', href: 'tel:+201102029184', ltr: true }
];

/* ==========================================================================
   ٢) عناصر الصفحة
   ========================================================================== */

const stage = document.getElementById('stage');
const el = {
  ghost: document.getElementById('ghost'),
  countNo: document.getElementById('chapterNo'),
  chapterTitle: document.getElementById('chapterTitle'),
  progress: document.getElementById('progressBar'),
  beat: document.getElementById('beat'),
  sign: document.getElementById('sign'),
  head: document.getElementById('head'),
  para: document.getElementById('para'),
  steps: document.getElementById('steps'),
  work: document.getElementById('work'),
  pips: document.getElementById('pips'),
  ticks: document.getElementById('ticks'),
  cue: document.getElementById('cue'),
  back: document.getElementById('back'),
  contact: document.getElementById('contact'),
  pages: document.getElementById('pages'),
  open: document.getElementById('open'),
  begin: document.getElementById('begin')
};

/* حالة العرض */
const state = { begun: false, pos: 0, dir: 1, step: 0, service: 0 };

/* عدد المشاهد كلها */
const TOTAL = CHAPTERS.reduce((n, c) => n + c.beats.length, 0);

/* ==========================================================================
   ٣) العرض
   ========================================================================== */

/* أي مشهد نحن فيه الآن: رقم الفصل ورقم المشهد داخله */
function current() {
  let n = state.pos;
  for (let i = 0; i < CHAPTERS.length; i++) {
    if (n < CHAPTERS[i].beats.length) return { ci: i, bi: n };
    n -= CHAPTERS[i].beats.length;
  }
  const last = CHAPTERS.length - 1;
  return { ci: last, bi: CHAPTERS[last].beats.length - 1 };
}

/* أول مشهد في فصل معيّن */
function firstBeatOf(ci) {
  let n = 0;
  for (let i = 0; i < ci; i++) n += CHAPTERS[i].beats.length;
  return n;
}

/* بناء عناصر تتكرر: النقاط، علامات الفصول، الخطوات، الخدمات، الروابط */
function buildStatic() {
  el.ticks.innerHTML = CHAPTERS.map((c, i) =>
    '<button type="button" data-jump="' + i + '" aria-label="' + c.title + '"></button>'
  ).join('');

  el.steps.innerHTML =
    '<div class="film-stepcards">' +
    STEPS.map((s, i) =>
      '<div class="film-stepcard" data-step="' + i + '">' +
      '<span class="film-stepno">0' + (i + 1) + '</span>' +
      '<h3>' + s.t + '</h3><p>' + s.d + '</p></div>'
    ).join('') +
    '</div>' +
    '<input class="film-range" type="range" min="0" max="' + (STEPS.length - 1) + '" step="1" value="0" aria-label="خطوات الملف">' +
    '<div class="film-rangebar"><i></i></div>';

  el.work.innerHTML =
    '<div class="film-rail">' +
    SERVICES.map((s, i) =>
      '<button type="button" class="film-chip" data-service="' + i + '">' +
      '<span>0' + (i + 1) + '</span>' + s.t + '</button>'
    ).join('') +
    '</div>' +
    '<div class="film-panel"><h3></h3><p></p></div>';

  el.contact.innerHTML = CONTACT.map((c) =>
    '<a href="' + c.href + '" target="_blank" rel="noreferrer">' +
    (c.ltr ? '<bdi dir="ltr">' + c.t + '</bdi>' : c.t) + '</a>'
  ).join('');

  el.pages.innerHTML = '<span>صفحات أخرى</span>' + PAGES.map((p) =>
    '<a href="' + p.href + '">' + p.t + '</a>'
  ).join('');
}

/* رسم المشهد الحالي */
function render(animate) {
  const { ci, bi } = current();
  const chapter = CHAPTERS[ci];
  const beat = chapter.beats[bi];
  const isLastBeat = ci === CHAPTERS.length - 1 && bi === chapter.beats.length - 1;

  /* خلفية الفصل ورقمه */
  stage.className = 'film-stage film-scene-' + chapter.id + (state.begun ? '' : ' film-closed');
  el.ghost.textContent = chapter.no;
  el.countNo.textContent = chapter.no;
  el.chapterTitle.textContent = chapter.title;
  el.progress.style.width = (((state.pos + 1) / TOTAL) * 100) + '%';

  /* النص */
  el.sign.hidden = ci !== CHAPTERS.length - 1;
  el.head.textContent = beat.h;
  el.para.textContent = beat.p;

  /* الشكل الخاص بالمشهد */
  el.steps.hidden = beat.view !== 'steps';
  el.work.hidden = beat.view !== 'work';
  if (beat.view === 'steps') paintSteps();
  if (beat.view === 'work') paintServices();

  /* النقاط وعلامات الفصول */
  el.pips.innerHTML = chapter.beats.map((_, i) =>
    '<i class="' + (i === bi ? 'on' : '') + '"></i>'
  ).join('');

  Array.from(el.ticks.children).forEach((b, i) => {
    b.className = i === ci ? 'cur' : (i < ci ? 'done' : '');
  });

  el.cue.textContent = state.pos >= TOTAL - 1 ? 'انتهى العرض' : 'اضغط للمتابعة';
  el.back.disabled = state.pos === 0;

  /* التواصل وروابط الصفحات: المشهد الأخير فقط */
  el.contact.hidden = !isLastBeat;
  el.pages.hidden = !isLastBeat;

  /* إعادة تشغيل حركة الدخول عند تغيير المشهد */
  if (animate) {
    el.beat.classList.remove('film-in', 'film-rev');
    void el.beat.offsetWidth;
    el.beat.classList.add(state.dir === 1 ? 'film-in' : 'film-rev');
  }
}

function paintSteps() {
  const cards = el.steps.querySelectorAll('.film-stepcard');
  cards.forEach((c, i) => c.classList.toggle('is-on', i === state.step));
  el.steps.querySelector('.film-range').value = state.step;
  el.steps.querySelector('.film-rangebar i').style.width = (state.step / (STEPS.length - 1)) * 100 + '%';
}

function paintServices() {
  const chips = el.work.querySelectorAll('.film-chip');
  chips.forEach((c, i) => {
    c.classList.toggle('is-on', i === state.service);
    c.setAttribute('aria-pressed', i === state.service ? 'true' : 'false');
  });
  const panel = el.work.querySelector('.film-panel');
  panel.querySelector('h3').textContent = SERVICES[state.service].t;
  panel.querySelector('p').textContent = SERVICES[state.service].d;
  panel.style.animation = 'none';
  void panel.offsetWidth;
  panel.style.animation = '';
}

/* ==========================================================================
   ٤) التنقل
   ========================================================================== */

function next() {
  if (state.pos >= TOTAL - 1) return;
  state.dir = 1;
  state.pos += 1;
  afterMove();
}

function prev() {
  if (state.pos === 0) return;
  state.dir = -1;
  state.pos -= 1;
  afterMove();
}

function jump(ci) {
  state.dir = firstBeatOf(ci) > state.pos ? 1 : -1;
  state.pos = firstBeatOf(ci);
  afterMove();
}

function afterMove() {
  const { ci } = current();
  if (ci !== afterMove.lastCi) { state.step = 0; state.service = 0; }
  afterMove.lastCi = ci;
  render(true);
}

/* ==========================================================================
   ٥) الأحداث
   ========================================================================== */

/* زر البداية */
el.begin.addEventListener('click', function () {
  state.begun = true;
  state.pos = 0;
  el.open.hidden = true;
  el.open.style.display = 'none';
  afterMove.lastCi = 0;
  render(true);
});

/* الضغط في أي مكان في المسرح = التالي */
document.getElementById('body').addEventListener('click', function () {
  if (state.begun) next();
});

/* زر السابق */
el.back.addEventListener('click', function (e) { e.stopPropagation(); prev(); });

/* علامات الفصول */
el.ticks.addEventListener('click', function (e) {
  const b = e.target.closest('[data-jump]');
  if (!b) return;
  e.stopPropagation();
  jump(Number(b.dataset.jump));
});

/* الخطوات: ضغط على البطاقة أو سحب الشريط */
el.steps.addEventListener('click', function (e) {
  e.stopPropagation();
  const card = e.target.closest('[data-step]');
  if (!card) return;
  state.step = Number(card.dataset.step);
  paintSteps();
});
el.steps.addEventListener('input', function (e) {
  if (e.target.classList.contains('film-range')) {
    state.step = Number(e.target.value);
    paintSteps();
  }
});

/* الخدمات: ضغط على البند */
el.work.addEventListener('click', function (e) {
  e.stopPropagation();
  const chip = e.target.closest('[data-service]');
  if (!chip) return;
  state.service = Number(chip.dataset.service);
  paintServices();
});

/* لوحة المفاتيح: مسافة أو إنتر أو سهم لليسار = التالي، سهم لليمين = السابق */
document.addEventListener('keydown', function (e) {
  if (!state.begun) return;
  const t = e.target;
  if (t && (t.tagName === 'BUTTON' || t.tagName === 'INPUT' || t.tagName === 'A')) return;
  if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowLeft') { e.preventDefault(); next(); }
  if (e.key === 'ArrowRight') { e.preventDefault(); prev(); }
});

/* السحب على الموبايل */
let touchStart = null;
stage.addEventListener('touchstart', function (e) {
  touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
}, { passive: true });
stage.addEventListener('touchend', function (e) {
  if (!touchStart) return;
  const dx = e.changedTouches[0].clientX - touchStart.x;
  const dy = e.changedTouches[0].clientY - touchStart.y;
  touchStart = null;
  if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4) {
    if (dx < 0) next(); else prev();
  }
}, { passive: true });

/* ==========================================================================
   ٦) البداية
   ========================================================================== */

buildStatic();
render(false);
