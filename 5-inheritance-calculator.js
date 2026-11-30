import Inheritance from './inheritance-core.js';
import Inventory from './inventory-core.js';

const heirFields = [
  ['wives', 'الزوجات', 4],
  ['husband', 'الزوج', 1],
  ['father', 'الأب', 1],
  ['mother', 'الأم', 1],
  ['sons', 'الأبناء', 100],
  ['daughters', 'البنات', 100],
  ['brothers', 'الإخوة الأشقاء', 100],
  ['sisters', 'الأخوات الشقيقات', 100],
  ['paternalBrothers', 'الإخوة لأب', 100],
  ['paternalSisters', 'الأخوات لأب', 100],
  ['maternalBrothers', 'الإخوة لأم', 100],
  ['maternalSisters', 'الأخوات لأم', 100]
];
const assetTypes = [
  ['apartment', 'شقة'],
  ['land', 'أرض'],
  ['car', 'سيارة'],
  ['shop', 'محل'],
  ['cash', 'نقد'],
  ['other', 'أصل آخر']
];
const stages = [
  ['funeral', 'مصاريف التجهيز'],
  ['debts', 'الديون'],
  ['bequest', 'الوصية النافذة']
];
const blankAsset = id => ({id, type: 'apartment', label: '', n: '1', d: '1', value: ''});
const blankObligations = () => Object.fromEntries(stages.map(([key]) => [key, {amount: '0', source: ''}]));
const state = {
  sex: 'm',
  heirs: Object.fromEntries(heirFields.map(([key]) => [key, '0'])),
  assets: [blankAsset('a1')],
  obligations: blankObligations()
};
const heirsRoot = document.getElementById('heir-fields');
const assetsRoot = document.getElementById('asset-list');
const obligationsRoot = document.getElementById('obligation-list');
const errorDialog = document.getElementById('error-dialog');
const errorBody = document.getElementById('error-body');
const resultDialog = document.getElementById('result-dialog');
const resultBody = document.getElementById('result-body');

function esc(value) {
  return String(value).replace(/[&<>'"]/g, char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'}[char]));
}
function piasters(raw) {
  const value = String(raw).trim()
    .replace(/[٠-٩]/g, char => String(char.charCodeAt(0) - 1632))
    .replace(/[٬,\s]/g, '')
    .replace('٫', '.');
  if (!value) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(value)) throw Error('اكتب المبلغ بالجنيه، بحد أقصى منزلتين عشريتين.');
  const [whole, fraction = ''] = value.split('.');
  const amount = Number(whole) * 100 + Number((fraction + '00').slice(0, 2));
  if (!Number.isSafeInteger(amount) || amount > 1000000000000) throw Error('المبلغ يتجاوز النطاق المدعوم.');
  return amount;
}
function frac(value) {
  let a = value.n, b = value.d;
  while (b) { const t = a % b; a = b; b = t; }
  const g = a || 1;
  return `${value.n / g}/${value.d / g}`;
}
function money(value) {
  return (value / 100).toLocaleString('ar-EG', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' ج.م';
}
function activeHeirFields() {
  return heirFields.filter(([key]) => key !== (state.sex === 'm' ? 'husband' : 'wives'));
}
function renderHeirs() {
  heirsRoot.innerHTML = activeHeirFields().map(([key, label, max]) => `
    <label class="calc-field">
      <span>${label}</span>
      <input type="number" min="0" max="${max}" step="1" inputmode="numeric" value="${state.heirs[key]}" data-kind="heir" data-key="${key}" aria-label="${label}">
    </label>`).join('');
  document.querySelectorAll('[data-action="sex"]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.value === state.sex));
  });
}
function assetTypeLabel(type) {
  return assetTypes.find(([value]) => value === type)?.[1] || 'أصل';
}
function renderAssets() {
  assetsRoot.innerHTML = state.assets.map((asset, index) => `
    <section class="asset-card" data-asset-id="${asset.id}">
      <div class="asset-head">
        <h3>الأصل ${index + 1}</h3>
        ${state.assets.length > 1 ? `<button class="text-btn" type="button" data-action="remove-asset" data-id="${asset.id}">حذف الأصل</button>` : ''}
      </div>
      <label class="calc-field">
        <span>اسم الأصل</span>
        <input type="text" value="${esc(asset.label)}" placeholder="مثال: الشقة" data-kind="asset-label" data-id="${asset.id}">
      </label>
      <label class="calc-field">
        <span>قيمة كامل الأصل بالجنيه (اختياري)</span>
        <input type="text" inputmode="decimal" value="${esc(asset.value)}" data-kind="asset-value" data-id="${asset.id}">
      </label>
      <details class="calc-details">
        <summary>حصة المتوفى ونوع الأصل</summary>
        <p>الافتراضي أن كامل الأصل المدخل للمتوفى. لو يملك جزءا منه فقط، أدخل حصته هنا.</p>
        <div class="pair-grid">
          <label class="calc-field"><span>البسط</span><input type="number" min="1" step="1" value="${asset.n}" data-kind="asset-n" data-id="${asset.id}"></label>
          <label class="calc-field"><span>المقام</span><input type="number" min="1" step="1" value="${asset.d}" data-kind="asset-d" data-id="${asset.id}"></label>
        </div>
        <label class="calc-field">
          <span>نوع الأصل</span>
          <select data-kind="asset-type" data-id="${asset.id}">
            ${assetTypes.map(([value, label]) => `<option value="${value}" ${value === asset.type ? 'selected' : ''}>${label}</option>`).join('')}
          </select>
        </label>
      </details>
    </section>`).join('');
  renderObligations();
}
function renderObligations() {
  const cashAssets = state.assets.filter(asset => asset.type === 'cash');
  obligationsRoot.innerHTML = stages.map(([key, label]) => `
    <section class="obligation-card">
      <h3>${label}</h3>
      <label class="calc-field">
        <span>المبلغ بالجنيه</span>
        <input type="text" inputmode="decimal" value="${esc(state.obligations[key].amount)}" data-kind="obligation-amount" data-key="${key}">
      </label>
      <label class="calc-field">
        <span>مصدر السداد النقدي</span>
        <select data-kind="obligation-source" data-key="${key}">
          <option value="">اختر عند وجود مبلغ</option>
          ${cashAssets.map(asset => `<option value="${asset.id}" ${state.obligations[key].source === asset.id ? 'selected' : ''}>${esc(asset.label || 'نقد دون وصف')}</option>`).join('')}
        </select>
      </label>
    </section>`).join('');
}
function setSex(value) {
  state.sex = value;
  state.heirs.wives = '0';
  state.heirs.husband = '0';
  renderHeirs();
}
function example() {
  state.sex = 'm';
  state.heirs = {...Object.fromEntries(heirFields.map(([key]) => [key, '0'])), wives: '1', sons: '1', daughters: '1'};
  state.assets = [
    {id: 'demo-a', type: 'apartment', label: 'شقة سكنية', n: '1', d: '2', value: '2000000'},
    {id: 'demo-c', type: 'cash', label: 'نقد متاح', n: '1', d: '1', value: '500000'},
    {id: 'demo-v', type: 'car', label: 'سيارة دون تقييم', n: '1', d: '1', value: ''}
  ];
  state.obligations = {
    funeral: {amount: '20000', source: 'demo-c'},
    debts: {amount: '80000', source: 'demo-c'},
    bequest: {amount: '0', source: ''}
  };
  renderHeirs();
  renderAssets();
}
function reset() {
  state.sex = 'm';
  state.heirs = Object.fromEntries(heirFields.map(([key]) => [key, '0']));
  state.assets = [blankAsset('a1')];
  state.obligations = blankObligations();
  renderHeirs();
  renderAssets();
}
function showError(message) {
  errorBody.innerHTML = String(message).split('\n').filter(Boolean).map(line => `<p>${esc(line)}</p>`).join('');
  if (!errorDialog.open) errorDialog.showModal();
}
function resultHtml(result) {
  const {inventory, shares} = result;
  const summary = inventory.netPiasters === null ? 'توزيع بالكسور، يوجد أصل دون تقييم.' : 'قيمة الأصول الموزعة: ' + money(inventory.netPiasters);
  const sharesHtml = shares.rows.map(heir => `
    <section class="share-card">
      <h3>${esc(heir.label)}${heir.count > 1 ? ` (${heir.count})` : ''}</h3>
      <p>نصيب الفئة: <bdi>${frac(heir.total)}</bdi> من الأصول الموزعة</p>
      ${heir.count > 1 ? `<p>لكل فرد: <bdi>${frac(heir.per)}</bdi></p>` : ''}
      ${inventory.netPiasters !== null ? `<p class="share-value">${money(inventory.netPiasters * heir.total.n / heir.total.d)}${heir.count > 1 ? ' للفئة كلها' : ''}</p>` : '<p>القيمة غير مكتملة. راجع حصته في كل أصل.</p>'}
      ${heir.count > 1 && inventory.netPiasters !== null ? `<p>لكل فرد: ${money(inventory.netPiasters * heir.per.n / heir.per.d)}</p>` : ''}
    </section>`).join('');
  const assetsHtml = inventory.distribution.map(asset => {
    const meta = inventory.assets.find(item => item.id === asset.id);
    return `
      <section class="asset-result">
        <h3>${esc(asset.label)}</h3>
        <p>حصة المتوفى من كامل الأصل: <bdi>${frac(meta.ownership)}</bdi></p>
        ${meta.type === 'cash' ? `<p>النقد المتبقي بعد السداد: ${money(meta.remainingPiasters)}</p>` : ''}
        <p>النصيب في الملكية، لا تقسيم مادي للأصل.</p>
        ${asset.rows.map(row => {
          const heir = shares.rows.find(item => item.key === row.key);
          return `
            <section class="share-card">
              <h4>${esc(row.label)}${heir.count > 1 ? ` (${heir.count})` : ''}</h4>
              <p>نصيب الفئة من ${meta.type === 'cash' ? 'النقد المتبقي' : 'حصة المتوفى'}: <bdi>${frac(row.estateFraction)}</bdi></p>
              ${row.wholeAssetFraction ? `<p>نصيب الفئة من كامل الأصل: <bdi>${frac(row.wholeAssetFraction)}</bdi></p>` : ''}
              ${heir.count > 1 ? `<p>نصيب الفرد من حصة المتوفى: <bdi>${frac(heir.per)}</bdi></p>` : ''}
              <p class="share-value">${row.valuePiastersExact ? 'قيمة نصيب الفئة: ' + money(row.valuePiastersExact.n / row.valuePiastersExact.d) : 'لم تُدخل قيمة لهذا الأصل.'}</p>
              ${row.valuePiastersExact && heir.count > 1 ? `<p>قيمة نصيب الفرد: ${money(row.valuePiastersExact.n / row.valuePiastersExact.d / heir.count)}</p>` : ''}
            </section>`;
        }).join('')}
      </section>`;
  }).join('');
  const legalHtml = shares.rows.map(heir => `
    <section class="share-card">
      <h4>${esc(heir.label)}</h4>
      <p>${heir.basis.map(esc).join('، ')}</p>
      ${heir.notes.map(note => `<p>${esc(note)}</p>`).join('')}
    </section>`).join('') + shares.notes.map(note => `<p>${esc(note)}</p>`).join('');
  return `
    <h2>النتيجة المختصرة</h2>
    <div class="result-note">نتيجة استرشادية. تقسيم حسابي للأصول كما أدخلتها. لم تُفحص الديون والوصايا أو صحة حصر الورثة. الكسور هي الأساس، والمبالغ من تقييمك ومقربة لأقرب قرش.</div>
    <section class="result-summary"><p>${summary}</p></section>
    ${sharesHtml}
    <details class="result-details"><summary>تفاصيل الأنصبة في كل أصل</summary>${assetsHtml}</details>
    <details class="result-details"><summary>السند القانوني والحجب والعول والرد</summary>${legalHtml}</details>
    <details class="result-details"><summary>كشف قيمة التركة والالتزامات</summary>
      <p>${inventory.grossPiasters === null ? 'إجمالي القيمة غير مكتمل.' : 'قيمة حصة المتوفى قبل الالتزامات: ' + money(inventory.grossPiasters)}</p>
      <p>الالتزامات: ${money(inventory.totalObligationsPiasters)}</p>
    </details>`;
}
function calculate() {
  try {
    const input = {deceased: state.sex};
    heirFields.forEach(([key, , max]) => {
      if (!/^\d+$/.test(state.heirs[key])) throw Error('راجع أعداد الورثة.');
      const count = Number(state.heirs[key]);
      if (!Number.isInteger(count) || count < 0 || count > max) throw Error('عدد الورثة خارج النطاق المدعوم.');
      input[key] = count;
    });
    const shares = Inheritance.compute(input);
    if (!shares.ok) throw Error(shares.flags.join(' '));
    if (!shares.check) throw Error('توقّف الحساب لعدم اكتمال فحص الأنصبة.');
    if (!state.assets.length) throw Error('لا يوجد أصل لتوزيعه. أضف أصلا من قسم موجودات التركة.');
    const inventoryInput = state.assets.map((asset, index) => {
      const n = Number(asset.n), d = Number(asset.d);
      if (!String(asset.n).trim() || !String(asset.d).trim() || !Number.isInteger(n) || !Number.isInteger(d) || n <= 0 || d <= 0 || n > d || d > 1000) {
        throw Error('الأصل ' + (index + 1) + ': حصة المتوفى غير صحيحة أو ناقصة. أدخل بسطا ومقاما صحيحين، مثل 1 و2 للنصف، بحيث البسط لا يزيد عن المقام والمقام لا يتجاوز 1000.');
      }
      const value = piasters(asset.value);
      if (asset.type === 'cash' && value === null) throw Error('الأصل النقدي ' + (index + 1) + ': أدخل مبلغ النقد بالجنيه، أو احذف الأصل إن لم يوجد.');
      return {
        id: asset.id,
        type: asset.type,
        label: asset.label.trim() || assetTypeLabel(asset.type) + ' ' + (index + 1),
        ownership: {n, d},
        valuePiasters: value
      };
    });
    const obligations = {};
    stages.forEach(([key]) => {
      const amount = piasters(state.obligations[key].amount);
      obligations[key] = {
        amountPiasters: amount,
        payments: amount && state.obligations[key].source ? [{assetId: state.obligations[key].source, amountPiasters: amount}] : [],
        validityReviewed: true
      };
    });
    const inventory = Inventory.estate({assets: inventoryInput, obligations, reviewedHeirScope: true, bequestScopeReviewed: true}, shares.rows);
    if (!inventory.ok) throw Error(inventory.errors.concat(inventory.pending).join('\n'));
    resultBody.innerHTML = resultHtml({inventory, shares});
    if (!resultDialog.open) resultDialog.showModal();
  } catch (error) {
    showError(error.message);
  }
}
function updateFromInput(target) {
  const kind = target.dataset.kind;
  if (!kind) return;
  if (kind === 'heir') state.heirs[target.dataset.key] = target.value;
  if (kind.startsWith('asset-')) {
    const asset = state.assets.find(item => item.id === target.dataset.id);
    if (!asset) return;
    if (kind === 'asset-label') asset.label = target.value;
    if (kind === 'asset-value') asset.value = target.value;
    if (kind === 'asset-n') asset.n = target.value;
    if (kind === 'asset-d') asset.d = target.value;
    if (kind === 'asset-type') asset.type = target.value;
    if (kind === 'asset-label' || kind === 'asset-type') renderObligations();
  }
  if (kind === 'obligation-amount') state.obligations[target.dataset.key].amount = target.value;
  if (kind === 'obligation-source') state.obligations[target.dataset.key].source = target.value;
}
document.addEventListener('input', event => updateFromInput(event.target));
document.addEventListener('change', event => updateFromInput(event.target));
document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'sex') setSex(button.dataset.value);
  if (action === 'example') example();
  if (action === 'reset') reset();
  if (action === 'add-asset') {
    state.assets.push(blankAsset('a' + Date.now()));
    renderAssets();
  }
  if (action === 'remove-asset') {
    const id = button.dataset.id;
    state.assets = state.assets.filter(asset => asset.id !== id);
    Object.values(state.obligations).forEach(obligation => {
      if (obligation.source === id) obligation.source = '';
    });
    renderAssets();
  }
  if (action === 'calculate') calculate();
  if (action === 'close-error') errorDialog.close();
  if (action === 'close-result') resultDialog.close();
});
renderHeirs();
renderAssets();
