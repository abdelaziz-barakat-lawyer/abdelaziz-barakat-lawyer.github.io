(function () {
  'use strict';

  var KINDS = {
    'appeal-civil': {
      days: 40, procedural: true, distance: true, startChoice: true,
      dateLabel: 'تاريخ صدور الحكم',
      hint: 'الميعاد أربعون يوما من تاريخ صدور الحكم (م227 مرافعات)، ويبدأ من تاريخ الإعلان في حالات التخلف عن الحضور (م213).',
      basis: 'أربعون يوما من تاريخ صدور الحكم',
      ref: 'المادة 227 من قانون المرافعات المدنية والتجارية 13 لسنة 1968'
    },
    'appeal-urgent': {
      days: 15, procedural: true, distance: true, startChoice: true,
      dateLabel: 'تاريخ صدور الحكم',
      hint: 'ميعاد الاستئناف في المواد المستعجلة خمسة عشر يوما أيا كانت المحكمة التي أصدرت الحكم (م227 مرافعات).',
      basis: 'خمسة عشر يوما في المواد المستعجلة',
      ref: 'الفقرة الثانية من المادة 227 من قانون المرافعات'
    },
    'appeal-pg': {
      days: 60, procedural: true, distance: false, startChoice: false,
      dateLabel: 'تاريخ صدور الحكم',
      hint: 'ميعاد استئناف النائب العام أو من يقوم مقامه ستون يوما (م227 مرافعات).',
      basis: 'ستون يوما للنائب العام',
      ref: 'الفقرة الثالثة من المادة 227 من قانون المرافعات'
    },
    'cassation': {
      days: 60, procedural: true, distance: false, startChoice: false,
      dateLabel: 'تاريخ صدور الحكم المطعون فيه',
      hint: 'ميعاد الطعن بالنقض ستون يوما من تاريخ صدور الحكم، ويسري في شأنه نص المادة 213 مرافعات في بداية الميعاد.',
      basis: 'ستون يوما للطعن بالنقض',
      ref: 'المادة 5 من قانون الطعن أمام محكمة النقض 57 لسنة 1959، المعدلة بالقانون 106 لسنة 1962'
    },
    'reconsider': {
      days: 40, procedural: true, distance: true, startChoice: false,
      dateLabel: 'تاريخ صدور الحكم',
      hint: 'ميعاد الالتماس أربعون يوما، ويبدأ في بعض أسباب الالتماس من تاريخ ظهور الغش أو الحكم بالتزوير أو ظهور الورقة (م242 مرافعات).',
      basis: 'أربعون يوما للتماس إعادة النظر',
      ref: 'المادة 242 من قانون المرافعات'
    },
    'admin-annul': {
      days: 60, procedural: true, distance: false, startChoice: false,
      dateLabel: 'تاريخ نشر القرار أو إعلانه',
      hint: 'ستون يوما من تاريخ نشر القرار المطعون فيه أو إعلان صاحب الشأن به، وينقطع الميعاد بالتظلم إلى الجهة الإدارية (م24 مجلس الدولة).',
      basis: 'ستون يوما لدعوى الإلغاء',
      ref: 'المادة 24 من قانون مجلس الدولة 47 لسنة 1972'
    },
    'presc-general': {
      years: 15, procedural: false, distance: false, startChoice: false,
      dateLabel: 'تاريخ نشوء الحق',
      hint: 'يتقادم الالتزام بانقضاء خمس عشرة سنة، ما لم يوجد نص خاص أو استثناء (م374 مدني).',
      basis: 'خمس عشرة سنة',
      ref: 'المادة 374 من القانون المدني 131 لسنة 1948'
    },
    'presc-periodic': {
      years: 5, procedural: false, distance: false, startChoice: false,
      dateLabel: 'تاريخ استحقاق الحق',
      hint: 'يتقادم بخمس سنوات كل حق دوري متجدد كأجرة المباني والفوائد والأجور والمعاشات (م375 مدني).',
      basis: 'خمس سنوات للحق الدوري',
      ref: 'المادة 375 من القانون المدني'
    },
    'presc-prof': {
      years: 5, procedural: false, distance: false, startChoice: false,
      dateLabel: 'تاريخ استحقاق الحق',
      hint: 'تتقادم بخمس سنوات حقوق الأطباء والمحامين والمهندسين والخبراء وغيرهم جزاء أعمال مهنتهم (م376 مدني).',
      basis: 'خمس سنوات للحقوق المهنية',
      ref: 'المادة 376 من القانون المدني'
    }
  };

  var DISTANCE = { egypt: 0, border: 15, abroad: 60 };
  var DISTANCE_REF = { egypt: '', border: 'خمسة عشر يوما لمقيم مناطق الحدود (م16 مرافعات)', abroad: 'ستون يوما لمقيم الخارج (م17 مرافعات)' };

  var form = document.getElementById('deadline-form');
  var kindSel = document.getElementById('kind');
  var dateInput = document.getElementById('event-date');
  var dateLabel = document.getElementById('date-label');
  var dateHint = document.getElementById('date-hint');
  var kindHint = document.getElementById('kind-hint');
  var startField = document.getElementById('start-field');
  var startSel = document.getElementById('start-basis');
  var domicileField = document.getElementById('domicile-field');
  var domicileSel = document.getElementById('domicile');
  var errorBox = document.getElementById('error-box');
  var result = document.getElementById('result');
  var resultDate = document.getElementById('result-date');
  var resultRemaining = document.getElementById('result-remaining');
  var resultBasis = document.getElementById('result-basis');
  var resultNote = document.getElementById('result-note');

  var dayFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  });
  var shortFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  });

  function todayUTC() {
    var parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    var map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    return Date.UTC(+map.year, +map.month - 1, +map.day);
  }

  function parseISO(value) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    var t = Date.UTC(y, mo - 1, d);
    var check = new Date(t);
    if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d) return null;
    return t;
  }

  function addDays(t, n) { return t + n * 86400000; }

  function addYears(t, n) {
    var d = new Date(t);
    var y = d.getUTCFullYear() + n;
    var mo = d.getUTCMonth();
    var day = d.getUTCDate();
    var probe = new Date(Date.UTC(y, mo, day));
    if (probe.getUTCMonth() !== mo) { probe = new Date(Date.UTC(y, mo + 1, 0)); }
    return probe.getTime();
  }

  function weekdayName(t) {
    return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', timeZone: 'UTC' }).format(new Date(t));
  }

  function syncForm() {
    var cfg = KINDS[kindSel.value];
    dateLabel.textContent = cfg.dateLabel;
    kindHint.textContent = cfg.hint;
    startField.hidden = !cfg.startChoice;
    domicileField.hidden = !cfg.distance;
    if (cfg.years) {
      dateHint.textContent = 'لا يحسب اليوم الأول من المدة، وتكمل المدة بانقضاء آخر يوم منها (م380 مدني).';
    } else {
      dateHint.textContent = 'لا يحسب يوم الصدور أو الإعلان نفسه، ويبدأ الحساب من اليوم التالي (م15 مرافعات).';
    }
  }

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.hidden = false;
    result.hidden = true;
  }

  function clearError() {
    errorBox.hidden = true;
    errorBox.textContent = '';
  }

  function calculate(ev) {
    if (ev) ev.preventDefault();
    clearError();
    var cfg = KINDS[kindSel.value];
    var start = parseISO(dateInput.value);
    if (!start) { showError('أدخل تاريخ بداية الميعاد.'); return; }
    var today = todayUTC();
    if (start > today) { showError('التاريخ في المستقبل. أدخل تاريخ الواقعة التي يبدأ منها الميعاد.'); return; }

    var items = [];
    var deadline;

    if (cfg.years) {
      deadline = addYears(start, cfg.years);
      items.push('<li><strong>' + cfg.basis + '</strong> — ' + cfg.ref + '.</li>');
      items.push('<li>بداية الحساب: ' + shortFmt.format(new Date(start)) + '، ولا يحسب اليوم الأول من المدة (م380 مدني).</li>');
    } else {
      deadline = addDays(start, cfg.days);
      items.push('<li><strong>' + cfg.basis + '</strong> — ' + cfg.ref + '.</li>');
      var startText = (cfg.startChoice && startSel.value === 'service')
        ? 'من تاريخ إعلان الحكم، لأن الميعاد يبدأ من الإعلان عند التخلف عن الحضور (م213 مرافعات)'
        : 'من تاريخ ' + cfg.dateLabel.replace('تاريخ ', '') + '، ولا يحسب يومه (م15 مرافعات)';
      items.push('<li>بداية الحساب: ' + startText + '.</li>');
    }

    if (cfg.distance) {
      var extra = DISTANCE[domicileSel.value] || 0;
      if (extra > 0) {
        deadline = addDays(deadline, extra);
        items.push('<li>إضافة ميعاد مسافة: <strong>' + extra + ' يوما</strong> — ' + DISTANCE_REF[domicileSel.value] + '.</li>');
      } else {
        items.push('<li>لا يضاف ميعاد مسافة: الموطن داخل مصر (م16 مرافعات).</li>');
      }
    } else if (!cfg.years) {
      items.push('<li>لم يضف ميعاد مسافة: قواعد هذا الطعن لا تخضع للمادتين 16 و17 من قانون المرافعات، ولكل طريق طعن قواعده.</li>');
    }

    if (cfg.procedural) {
      var wd = new Date(deadline).getUTCDay();
      if (wd === 5 || wd === 6) {
        var shift = wd === 5 ? 2 : 1;
        var shifted = addDays(deadline, shift);
        items.push('<li>آخر يوم وقع ' + weekdayName(deadline) + '، فامتد الميعاد إلى أول يوم عمل بعده — ' + weekdayName(shifted) + ' ' + shortFmt.format(new Date(shifted)) + ' (م18 مرافعات).</li>');
        deadline = shifted;
      }
    }

    var diff = Math.round((deadline - today) / 86400000);
    resultDate.textContent = dayFmt.format(new Date(deadline));
    resultRemaining.classList.toggle('late', diff < 0);
    if (diff > 1) {
      resultRemaining.textContent = 'المتبقي ' + diff + ' يوما من اليوم';
    } else if (diff === 1) {
      resultRemaining.textContent = 'المتبقي يوم واحد من اليوم';
    } else if (diff === 0) {
      resultRemaining.textContent = 'آخر يوم هو اليوم';
    } else if (diff === -1) {
      resultRemaining.textContent = 'انقضى هذا الميعاد قبل يوم واحد';
    } else {
      resultRemaining.textContent = 'انقضى هذا الميعاد قبل ' + Math.abs(diff) + ' يوما';
    }

    resultBasis.innerHTML = items.join('');
    resultNote.textContent = cfg.procedural
      ? 'الحاسبة لا تعرف الأعياد الرسمية ولا قرارات تعطيل العمل. راجع التقويم الرسمي قبل الاعتماد على اليوم الأخير، وقدم الطعن قبل آخر يوم.'
      : 'الحاسبة لا تحسب وقف التقادم أو انقطاعه ولا حالات عدم سريانه (م382 و383 مدني)، ولا تحدد ما إذا كان الحق ما زال قائما.';
    result.hidden = false;
    result.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  kindSel.addEventListener('change', function () { syncForm(); clearError(); result.hidden = true; });
  form.addEventListener('submit', calculate);
  syncForm();
})();
