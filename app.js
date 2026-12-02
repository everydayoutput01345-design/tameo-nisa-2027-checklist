'use strict';

(() => {
  const STORAGE_KEY = 'tameo.nisa-preparation.2027.v1';
  const NOTE_URL = 'https://note.com/long_whale5827/n/na006653b1099';
  const groups = [
    { title: 'まずは、家計の準備', items: [
      ['2026年のNISA残り枠を確認する', '未使用の年間投資枠は翌年へ繰り越せませんが、使い切るための無理な投資は不要です。年内扱いは受渡日で確認します。'],
      ['生活防衛資金が十分にあるか確認する', '収入が減ったり、急な出費があったりしても、生活を続けられる現金を確保しましょう。'],
      ['2027年に必要な大きな出費を確認する', '教育費、車検、旅行など、近く使う予定のお金は投資資金と分けて考えます。']
    ]},
    { title: '自分に合う、投資の設定', items: [
      ['毎月の積立金額を決める', '毎月の収支から、無理なく続けられる金額を。まずは少額、または見送る判断でも大丈夫です。'],
      ['つみたて投資枠と成長投資枠の配分を決める', '両方の枠を使う必要はありません。成長投資枠を使わず、つみたて投資枠だけの計画も選べます。'],
      ['保有している投資信託や株式を確認する', '何に投資しているか、商品の重なりやリスク、保有額を一覧で確認しましょう。'],
      ['クレジットカード積立の設定期限を確認する', '締切は証券会社やカードによって異なります。2027年最初の買付に間に合う設定日を公式案内で確認します。'],
      ['ボーナス時の追加投資額を決める', '先に使い道と手元に残すお金を決めましょう。追加投資は0円でも構いません。']
    ]},
    { title: '最後に、無理がないか確認', items: [
      ['2027年の積立設定を完了する', '証券会社の設定一覧で金額・商品・投資枠・決済方法・初回買付日を確認。このツールのチェックでは注文は出ません。'],
      ['無理な投資計画になっていないか確認する', '生活費や予定している支払いを圧迫せず、値下がりしても続けられる計画かを確認します。']
    ]}
  ];

  const list = document.getElementById('checklist');
  const countNode = document.getElementById('completed-count');
  const percentageNode = document.getElementById('percentage');
  const progress = document.querySelector('[role="progressbar"]');
  const fill = document.getElementById('progress-fill');
  const progressMessage = document.getElementById('progress-message');
  const saveStatus = document.getElementById('save-status');
  const status = document.getElementById('status-message');
  const celebration = document.getElementById('celebration');
  const resetButton = document.getElementById('reset-button');
  const resetDialog = document.getElementById('reset-dialog');
  const copyButton = document.getElementById('copy-button');
  const copyDialog = document.getElementById('copy-dialog');
  const copyText = document.getElementById('copy-text');
  const titles = groups.flatMap(group => group.items.map(item => item[0]));
  const total = titles.length;
  let checked = Array(total).fill(false);
  let storageAvailable = true;
  let restoreWarning = false;
  let announcementTimer;

  function announce(message) {
    clearTimeout(announcementTimer);
    status.textContent = '';
    announcementTimer = setTimeout(() => { status.textContent = message; }, 30);
  }

  function validSavedState(value) {
    return value && value.version === 1 && Array.isArray(value.checked) &&
      value.checked.length === total && value.checked.every(item => typeof item === 'boolean');
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw !== null) {
        const saved = JSON.parse(raw);
        if (validSavedState(saved)) checked = saved.checked.slice();
        else restoreWarning = true;
      }
    } catch (error) {
      if (error instanceof SyntaxError) restoreWarning = true;
      else storageAvailable = false;
    }
  }

  function updateSaveStatus() {
    saveStatus.classList.toggle('is-warning', !storageAvailable || restoreWarning);
    if (!storageAvailable) {
      saveStatus.textContent = 'このブラウザでは保存できません。閉じる前にコピーやPDF保存をご利用ください。';
    } else if (restoreWarning) {
      saveStatus.textContent = '保存データを読み込めず、未チェックで表示しています。次の操作から新しく保存します。';
    } else {
      const dot = document.createElement('span');
      dot.setAttribute('aria-hidden', 'true');
      dot.textContent = '●';
      saveStatus.replaceChildren(dot, document.createTextNode(' このブラウザに自動保存'));
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, checked }));
      storageAvailable = true;
      restoreWarning = false;
    } catch (error) {
      storageAvailable = false;
    }
    updateSaveStatus();
  }

  function renderList() {
    let index = 0;
    groups.forEach((group, groupIndex) => {
      const section = document.createElement('section');
      section.className = 'checklist-group';
      section.setAttribute('aria-labelledby', `group-${groupIndex}`);
      const heading = document.createElement('h2');
      heading.id = `group-${groupIndex}`;
      heading.className = 'group-heading';
      heading.append(document.createTextNode(group.title));
      const groupCount = document.createElement('span');
      groupCount.className = 'group-count';
      groupCount.textContent = `${group.items.length}項目`;
      heading.append(groupCount);
      const ul = document.createElement('ul');
      ul.className = 'check-items';
      group.items.forEach(([title, detail]) => {
        const itemIndex = index++;
        const li = document.createElement('li');
        li.className = 'check-item';
        const label = document.createElement('label');
        label.className = 'check-label';
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.className = 'check-input';
        input.id = `check-${itemIndex}`;
        input.checked = checked[itemIndex];
        input.setAttribute('aria-labelledby', `title-${itemIndex}`);
        input.setAttribute('aria-describedby', `detail-${itemIndex}`);
        const content = document.createElement('span');
        content.className = 'item-content';
        const titleSpan = document.createElement('span');
        titleSpan.className = 'item-title';
        titleSpan.id = `title-${itemIndex}`;
        const number = document.createElement('span');
        number.className = 'item-number';
        number.setAttribute('aria-hidden', 'true');
        number.textContent = `${String(itemIndex + 1).padStart(2, '0')}.`;
        titleSpan.append(number, document.createTextNode(title));
        const detailSpan = document.createElement('span');
        detailSpan.className = 'item-detail';
        detailSpan.id = `detail-${itemIndex}`;
        detailSpan.textContent = detail;
        content.append(titleSpan, detailSpan);
        label.append(input, content);
        li.append(label);
        ul.append(li);
        input.addEventListener('change', () => {
          checked[itemIndex] = input.checked;
          save();
          update(true);
        });
      });
      section.append(heading, ul);
      list.append(section);
    });
  }

  function update(shouldAnnounce = false) {
    const completed = checked.filter(Boolean).length;
    const percentage = Math.round(completed / total * 100);
    countNode.textContent = completed;
    percentageNode.textContent = `${percentage}%`;
    fill.style.width = `${percentage}%`;
    progress.setAttribute('aria-valuenow', String(completed));
    progress.setAttribute('aria-valuetext', `${total}項目中${completed}項目完了、達成率${percentage}%`);
    document.querySelectorAll('.check-item').forEach((item, index) => {
      item.classList.toggle('is-complete', checked[index]);
      item.querySelector('input').checked = checked[index];
    });
    celebration.hidden = completed !== total;
    progressMessage.textContent = completed === total ? '10項目の確認が終わりました。おつかれさまでした！' : completed === 0 ? 'できた項目から、チェックを付けてみましょう。' : `あと${total - completed}項目。自分のペースで進めましょう。`;
    if (shouldAnnounce) announce(completed === total ? '全10項目の確認が終わりました。おつかれさまでした！' : `${total}項目中${completed}項目完了。達成率${percentage}%。`);
  }

  function resetChecks() {
    checked = Array(total).fill(false);
    save();
    update();
    announce('すべてのチェックを外しました。');
  }

  function closeReset() {
    resetDialog.close();
    resetButton.focus();
  }

  resetButton.addEventListener('click', () => {
    if (typeof resetDialog.showModal === 'function') resetDialog.showModal();
    else if (window.confirm('このブラウザに保存したすべてのチェックを外しますか？ この操作は元に戻せません。')) resetChecks();
  });
  document.getElementById('reset-cancel').addEventListener('click', closeReset);
  document.getElementById('reset-confirm').addEventListener('click', () => {
    resetChecks();
    closeReset();
  });
  resetDialog.addEventListener('cancel', () => { setTimeout(() => resetButton.focus(), 0); });
  document.getElementById('print-button').addEventListener('click', () => window.print());

  function checklistText() {
    const completed = checked.filter(Boolean).length;
    return [
      '2027年 新NISA準備チェックリスト',
      `完了：${completed}/${total}項目（${Math.round(completed / total * 100)}%）`,
      '',
      ...titles.map((title, index) => `${checked[index] ? '☑' : '☐'} ${index + 1}. ${title}`),
      '',
      '投資を急ぐ必要はありません。生活費や近く使うお金を優先し、無理のない計画を。',
      `会社員のためおのnote：${NOTE_URL}`
    ].join('\n');
  }

  function showCopyFallback(text) {
    copyText.value = text;
    if (typeof copyDialog.showModal === 'function') {
      copyDialog.showModal();
      copyText.focus();
      copyText.select();
      copyText.setSelectionRange(0, text.length);
    } else {
      window.prompt('次のテキストを選択してコピーしてください。', text);
    }
  }

  copyButton.addEventListener('click', async () => {
    const text = checklistText();
    copyButton.disabled = true;
    try {
      if (!window.isSecureContext || !navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      announce('チェックリストをコピーしました。メモなどに貼り付けて使えます。');
      copyButton.dataset.copied = 'true';
      const labelNode = Array.from(copyButton.childNodes).find(node => node.nodeType === Node.TEXT_NODE);
      if (labelNode) labelNode.textContent = 'コピーしました';
      setTimeout(() => {
        if (labelNode) labelNode.textContent = 'チェックリストをコピー';
        delete copyButton.dataset.copied;
      }, 2200);
    } catch (error) {
      showCopyFallback(text);
    } finally {
      copyButton.disabled = false;
    }
  });
  document.getElementById('copy-close').addEventListener('click', () => {
    copyDialog.close();
    copyButton.focus();
  });
  copyDialog.addEventListener('cancel', () => { setTimeout(() => copyButton.focus(), 0); });

  load();
  renderList();
  update();
  updateSaveStatus();
})();
