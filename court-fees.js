(function () {
  'use strict';

  var TYPES = {
    'claim-value': { kind: 'value', label: 'دعوى معلومة القيمة', hint: 'الرسم النسبي على قيمة الدعوى حسب فئات المادة 1، بحد أقصى مقرر في المادة 9.', ref: 'المادتان 1 و9 من قانون الرسوم القضائية 90 لسنة 1944' },
    'claim-partition': { kind: 'value', half: true, label: 'دعوى قسمة بين شركاء', hint: 'الرسم النسبي على قيمة الدعوى، ويخفض إلى النصف في دعاوى القسمة (م6).', ref: 'المادتان 1 و6 و9 من قانون الرسوم القضائية' },
    'appeal-value': { kind: 'value', label: 'استئناف معلوم القيمة', hint: 'الرسم النسبي على القيمة المرفوع بها الاستئناف (م3).', ref: 'المادتان 3 و9 من قانون الرسوم القضائية' },
    'claim-unknown-partial': { kind: 'fixed', amount: 5, label: 'دعوى مجهولة القيمة أمام المحكمة الجزئية', ref: 'المادة 1 فقرة ثانية، بعد تعديل القانون 126 لسنة 2009' },
    'claim-unknown-total': { kind: 'fixed', amount: 15, label: 'دعوى مجهولة القيمة أمام المحكمة الابتدائية', ref: 'المادة 1 فقرة ثانية، بعد تعديل القانون 126 لسنة 2009' },
    'urgent-unknown': { kind: 'fixed', amount: 10, label: 'منازعة مجهولة القيمة أمام القضاء المستعجل', ref: 'المادة 1 فقرة ثانية، بعد تعديل القانون 126 لسنة 2009' },
    'appeal-unknown-partial': { kind: 'fixed', amount: 10, label: 'استئناف مجهول القيمة أمام المحكمة الابتدائية', ref: 'المادة 3 فقرة ثانية، بعد تعديل القانون 126 لسنة 2009' },
    'appeal-unknown-urgent': { kind: 'fixed', amount: 15, label: 'استئناف مجهول القيمة عن حكم مستعجل', ref: 'المادة 3 فقرة ثانية، بعد تعديل القانون 126 لسنة 2009' },
    'appeal-unknown-high': { kind: 'fixed', amount: 30, label: 'استئناف مجهول القيمة أمام محكمة الاستئناف', ref: 'المادة 3 فقرة ثانية، بعد تعديل القانون 126 لسنة 2009' },
    'cassation': { kind: 'fixed', amount: 75, label: 'طعن بالنقض', ref: 'المادة 4 فقرة أولى، بعد تعديل القانون 126 لسنة 2009' },
    'cassation-stay': { kind: 'fixed', amount: 40, label: 'طلب وقف تنفيذ أمام محكمة النقض', ref: 'المادة 4 فقرة أولى، بعد تعديل القانون 126 لسنة 2009' }
  };

  var BANDS = [
    { from: 0, to: 250, rate: 0.02, label: 'حتى 250' },
    { from: 250, to: 2000, rate: 0.03, label: 'من 250 إلى 2000' },
    { from: 2000, to: 4000, rate: 0.04, label: 'من 2000 إلى 4000' },
    { from: 4000, to: Infinity, rate: 0.05, label: 'أكثر من 4000' }
  ];

  var form = document.getElementById('fees-form');
  var typeSel = document.getElementById('claim-type');
  var valueField = document.getElementById('value-field');
  var valueInput = document.getElementById('claim-value');
  var typeHint = document.getElementById('type-hint');
  var errorBox = document.getElementById('error-box');
  var result = document.getElementById('result');
  var resultBody = document.getElementById('result-body');
  var resultNote = document.getElementById('result-note');

  var nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

  function capFor(v) {
    if (v <= 40000) return 1000;
    if (v <= 100000) return 2000;
    if (v <= 1000000) return 5000;
    return 10000;
  }

  function relative(v) {
    var rows = [];
    var subtotal = 0;
    BANDS.forEach(function (b) {
      if (v <= b.from) return;
      var portion = Math.min(v, b.to) - b.from;
      var amount = portion * b.rate;
      subtotal += amount;
      rows.push({ label: b.label, portion: portion, rate: b.rate, amount: amount });
    });
    return { rows: rows, subtotal: subtotal };
  }

  function syncForm() {
    var cfg = TYPES[typeSel.value];
    valueField.hidden = cfg.kind !== 'value';
    typeHint.textContent = cfg.hint;
    if (cfg.kind !== 'value') valueInput.value = '';
  }

  function clearError() { errorBox.hidden = true; errorBox.textContent = ''; }
  function showError(msg) { errorBox.textContent = msg; errorBox.hidden = false; result.hidden = true; }

  function money(n) { return nf.format(Math.round(n * 100) / 100) + ' جنيه'; }

  var FUND_SRC = 'رسم خاص لصندوق الخدمات الصحية والاجتماعية لأعضاء الهيئات القضائية يعادل نصف الرسم الأصلي (المادة الأولى مكرر من القانون 36 لسنة 1975 المعدل بالقانون 7 لسنة 1985). المصدر نسخة تجميعية غير رسمية، ويُراجع قلم الكتاب للتأكيد.';

  function fundBlock(total) {
    var fund = total / 2;
    return '<div class="fee-fund">' +
      '<div class="fee-fund-row"><span>الرسم الخاص للصندوق (نصف الرسم الأصلي)</span><span class="num-cell">' + money(fund) + '</span></div>' +
      '<div class="fee-fund-row sum"><span>الرسم ومعه الرسم الخاص، قبل الرسوم الخدمية والمميكنة</span><span class="num-cell">' + money(total + fund) + '</span></div>' +
      '</div><p class="fee-fund-src">' + FUND_SRC + '</p>';
  }

  function calculate(ev) {
    if (ev) ev.preventDefault();
    clearError();
    var cfg = TYPES[typeSel.value];

    if (cfg.kind === 'fixed') {
      resultBody.innerHTML = '<p class="result-date">' + money(cfg.amount) + '</p>' +
        '<ul class="result-basis"><li><strong>' + cfg.label + '</strong> — رسم ثابت.</li>' +
        '<li>' + cfg.ref + '.</li></ul>' + fundBlock(cfg.amount);
      resultNote.textContent = 'هذا هو الرسم القانوني الأصلي، ويضاف إليه الرسم الخاص للصندوق. تفرض المحاكم رسوما خدمية ومميكنة إضافية بقراراتها، ولا تشملها الحاسبة.';
      result.hidden = false;
      result.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    var raw = (valueInput.value || '').trim();
    var v = Number(raw.replace(',', '.'));
    if (!raw || !isFinite(v) || v <= 0) { showError('أدخل قيمة صحيحة أكبر من صفر.'); return; }
    if (v > 1000000000) { showError('القيمة كبيرة جدا. راجع الرقم المدخل.'); return; }

    var calc = relative(v);
    var cap = capFor(v);
    var afterCap = Math.min(calc.subtotal, cap);
    var total = cfg.half ? afterCap / 2 : afterCap;

    var html = '<p class="fee-caption">القيم بالجنيه</p><table class="fee-table"><thead><tr><th>الشريحة</th><th>المبلغ الخاضع</th><th>الرسم</th></tr></thead><tbody>';
    calc.rows.forEach(function (r) {
      html += '<tr><td>' + r.label + '</td><td class="num-cell">' + nf.format(r.portion) + '</td><td class="num-cell">' + nf.format(Math.round(r.amount * 100) / 100) + '</td></tr>';
    });
    html += '<tr><td><strong>مجموع الشرائح</strong></td><td></td><td class="num-cell"><strong>' + nf.format(Math.round(calc.subtotal * 100) / 100) + '</strong></td></tr>';
    if (calc.subtotal > cap) {
      html += '<tr><td>سقف المادة 9 لقيمة ' + nf.format(v) + ' جنيه</td><td></td><td class="num-cell">' + nf.format(cap) + '</td></tr>';
    }
    html += '</tbody></table>';

    if (cfg.half) {
      html += '<p class="result-label">بعد تخفيض القسمة إلى النصف (م6)</p>';
    }
    html += '<div class="fee-total"><span>الإجمالي</span><span class="amount">' + money(total) + '</span></div>';
    html += fundBlock(total);

    resultBody.innerHTML = html;
    resultNote.textContent = 'يحصل ربع الرسوم النسبية ونصف الرسوم الثابتة عند تقديم إعلان الدعوى، والباقي عند قيدها في الجدول (م10)، ويسوى الرسم على أساس ما حكم به (م9). لا تشمل الحاسبة الرسوم الخدمية والمميكنة ولا رسوم الإعلان والصور والتنفيذ.';
    result.hidden = false;
    result.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  typeSel.addEventListener('change', function () { syncForm(); clearError(); result.hidden = true; });
  form.addEventListener('submit', calculate);
  syncForm();
})();
