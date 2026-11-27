
(() => {
  const $ = id => document.getElementById(id);
  let records = [], generation = 0;

  function status(s) {
    $('adminStatus').textContent = s;
  }

  const make = (tag, text, css) => {
    const e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;
    if (css) e.style.cssText = css;
    return e;
  };

  const date = v => {
    const d = new Date(v);
    return Number.isNaN(d.getTime())
      ? String(v ?? '')
      : new Intl.DateTimeFormat('ja-JP', {
          dateStyle: 'medium',
          timeStyle: 'short',
          timeZone: 'Asia/Tokyo'
        }).format(d) + ' JST';
  };

  const block = `
    background:#142b36;
    border:1px solid #ffffff18;
    border-radius:10px;
    padding:16px;
    min-width:0;
  `;

  function field(label, value) {
    const box = make('div', undefined, block);

    box.append(
      make('div', label, `
        font-size:12px;
        color:#a8bfc5;
        margin-bottom:7px;
        font-weight:600;
      `),
      make(
        'div',
        String(value ?? '').trim() ? String(value) : '未入力',
        `
          white-space:pre-wrap;
          overflow-wrap:anywhere;
          line-height:1.7;
          color:#edf4f2;
        `
      )
    );

    return box;
  }

  function linkField(label, value) {
    const box = field(label, value);

    if (!value) return box;

    try {
      const url = new URL(value);

      // 安全なHTTP・HTTPSリンクのみ許可
      if (!['http:', 'https:'].includes(url.protocol)) {
        return box;
      }

      const link = make('a', value, `
        color:#8dcde8;
        text-decoration:underline;
        overflow-wrap:anywhere;
      `);

      link.href = url.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';

      box.lastElementChild.replaceChildren(link);

    } catch {
      // URLとして無効な場合は通常のテキスト表示
    }

    return box;
  }

  function emailField(label, value) {
    const box = field(label, value);
    const email = String(value ?? '').trim();

    if (!/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email)) {
      return box;
    }

    const link = make('a', email, `
      color:#8dcde8;
      text-decoration:underline;
      overflow-wrap:anywhere;
    `);

    link.href = 'mailto:' + encodeURIComponent(email);

    box.lastElementChild.replaceChildren(link);

    return box;
  }

  function section(parent, title) {
    parent.append(
      make('h3', title, `
        font-size:16px;
        color:#b9e1c8;
        margin:24px 0 12px;
      `)
    );
  }

  function answersOf(row) {
    let a = row.answers;

    if (typeof a === 'string') {
      try {
        a = JSON.parse(a);
      } catch {
        return [];
      }
    }

    return Object.values(a || {}).filter(
      x => x && typeof x === 'object'
    );
  }

  function render() {
    const target = $('records');

    const open = new Set(
      [...target.querySelectorAll('details[data-record-id][open]')]
        .map(x => x.dataset.recordId)
    );

    target.replaceChildren();

    // 回答件数のサマリー
    if (records.length) {
      const stats = make('div', undefined, `
        display:grid;
        grid-template-columns:repeat(
          auto-fit,minmax(min(100%,180px),1fr)
        );
        gap:12px;
        margin:18px 0;
      `);

      const summaries = [
        ['受信した回答', records.length],
        [
          'アンケート回答あり',
          records.filter(r =>
            answersOf(r).some(a =>
              String(a.answer ?? '').trim()
            )
          ).length
        ]
      ];

      for (const [label, n] of summaries) {
        const c = make('div', undefined, block);

        c.append(
          make('div', label, `
            font-size:13px;
            color:#a8bfc5;
          `),
          make('strong', n + ' 件', `
            display:block;
            font-size:28px;
            color:#b9e1c8;
            margin-top:5px;
          `)
        );

        stats.append(c);
      }

      target.append(stats);
    }

    // 新着順に回答カードを表示
    for (const row of [...records].sort(
      (a, b) => String(b.created_at)
        .localeCompare(String(a.created_at))
    )) {
      const answers = answersOf(row);

      const count = answers.filter(a =>
        String(a.answer ?? '').trim()
      ).length;

      const d = make('details', undefined, `
        border:1px solid #ffffff26;
        border-radius:14px;
        background:#10212c;
        margin:14px 0;
        overflow:hidden;
      `);

      d.dataset.recordId = row.id;
      d.open = open.has(String(row.id));

      // 折りたたみカードのヘッダー
      const s = make('summary', undefined, `
        cursor:pointer;
        padding:20px 22px;
        list-style-position:inside;
        overflow-wrap:anywhere;
      `);

      s.append(
        make('strong', row.name || '名前なし', `
          font-size:20px;
          color:#edf4f2;
        `),
        make('span', row.purpose || 'お問い合わせ', `
          display:inline-block;
          margin-left:12px;
          padding:3px 9px;
          background:#25443f;
          border-radius:20px;
          color:#b9e1c8;
          font-size:12px;
          vertical-align:middle;
        `),
        make(
          'div',
          date(row.created_at) +
            ' / ' + (row.region || '地域未入力') +
            ' / アンケート ' + count + ' 件',
          `
            font-size:13px;
            color:#a8bfc5;
            margin:8px 0 0 19px;
          `
        )
      );

      const body = make('div', undefined, `
        padding:0 22px 22px;
        border-top:1px solid #ffffff18;
      `);

      // 基本情報
      section(body, '基本情報');

      const grid = make('div', undefined, `
        display:grid;
        grid-template-columns:repeat(
          auto-fit,minmax(min(100%,220px),1fr)
        );
        gap:10px;
      `);

      grid.append(
        emailField('メールアドレス', row.email),
        field('活動地域', row.region),
        linkField('Webサイト・GitHub', row.website),
        field('お問い合わせ種別', row.purpose)
      );

      body.append(grid);

      // メッセージ
      section(body, 'メッセージ');
      body.append(
        field('お問い合わせ内容', row.message)
      );

      // 技術アンケート
      section(body, '技術アンケート');

      if (!count) {
        body.append(
          make(
            'p',
            '任意アンケートへの回答はありません。',
            'font-size:14px;color:#a8bfc5;'
          )
        );
      }

      if (count) {
        const list = make('div', undefined, `
          display:grid;
          gap:10px;
        `);

        answers.forEach((a, i) => {
          const c = make('div', undefined, block);

          c.append(
            make(
              'div',
              'QUESTION ' + String(i + 1).padStart(2, '0'),
              `
                font-size:11px;
                letter-spacing:.12em;
                color:#a8bfc5;
                margin-bottom:6px;
              `
            ),
            make('div', a.question || '質問', `
              font-weight:600;
              color:#edf4f2;
              overflow-wrap:anywhere;
            `),
            make(
              'div',
              String(a.answer ?? '').trim()
                ? String(a.answer)
                : '未回答',
              `
                border-top:1px solid #ffffff20;
                margin-top:12px;
                padding-top:12px;
                color:#c7dfda;
                white-space:pre-wrap;
                overflow-wrap:anywhere;
                line-height:1.7;
              `
            )
          );

          list.append(c);
        });

        body.append(list);
      }

      // 内部情報は別途折りたたみ
      const meta = make('details', undefined, `
        margin:22px 0;
        color:#a8bfc5;
        font-size:12px;
      `);

      meta.append(
        make('summary', '受付情報', `
          cursor:pointer;
          margin-bottom:10px;
        `),
        field('受付ID', row.id),
        field('アンケートバージョン', row.version)
      );

      body.append(meta);

      // 削除ボタン
      const b = make('button', 'この回答を削除', `
        background:transparent;
        color:#ffb4aa;
        border:1px solid #ffb4aa;
        padding:8px 12px;
        border-radius:6px;
        cursor:pointer;
      `);

      b.type = 'button';

      b.onclick = async () => {
        if (!confirm('この回答を完全に削除しますか？')) {
          return;
        }

        const g = generation;
        b.disabled = true;

        try {
          await request(
            '/api/admin/' + encodeURIComponent(row.id),
            { method: 'DELETE' }
          );

          if (g !== generation) return;

          records = records.filter(r => r.id !== row.id);
          render();
          status('削除しました。');

        } catch (e) {
          if (g === generation) status(e.message);
        } finally {
          b.disabled = false;
        }
      };

      body.append(b);
      d.append(s, body);
      target.append(d);
    }

    $('json').disabled =
      $('csv').disabled = !records.length;
  }

  // 管理APIへのリクエスト
  async function request(path, options = {}) {
    const r = await fetch(path, {
      ...options,
      cache: 'no-store',
      headers: {
        Authorization: 'Bearer ' + $('key').value
      }
    });

    const j = await r.json();

    if (!r.ok) {
      throw Error(j.error || '取得できませんでした。');
    }

    return j;
  }

  // ファイル出力
  function download(name, text, type) {
    const a = document.createElement('a');

    a.href = URL.createObjectURL(
      new Blob([text], { type })
    );

    a.download = name;
    a.click();

    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // 回答取得
  $('load').onclick = async () => {
    const g = ++generation;

    records = [];
    render();
    status('取得中…');

    try {
      let cursor = '', all = [];

      do {
        const j = await request(
          '/api/admin?cursor=' + encodeURIComponent(cursor)
        );

        if (g !== generation) return;

        all.push(...j.records);
        cursor = j.next || '';

      } while (cursor);

      records = all;
      render();
      status(records.length + '件を取得しました。');

    } catch (e) {
      if (g === generation) status(e.message);
    }
  };

  // 表示消去
  $('clear').onclick = () => {
    generation++;
    records = [];
    $('key').value = '';
    render();
    status('表示を消去しました。');
  };

  // JSON出力
  $('json').onclick = () => download(
    'bluebikebase-responses.json',
    JSON.stringify(records, null, 2),
    'application/json'
  );

  // CSV出力
  $('csv').onclick = () => {
    const keys = [
      'id',
      'created_at',
      'name',
      'email',
      'purpose',
      'region',
      'website',
      'message',
      'version',
      'answers'
    ];

    const cell = v => {
      let s = typeof v === 'object'
        ? JSON.stringify(v)
        : String(v ?? '');

      if (/^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(s)) {
        s = "'" + s;
      }

      return '"' + s.replaceAll('"', '""') + '"';
    };

    download(
      'bluebikebase-responses.csv',
      '\uFEFF' + [
        keys.join(','),
        ...records.map(r =>
          keys.map(k => cell(r[k])).join(',')
        )
      ].join('\r\n'),
      'text/csv;charset=utf-8'
    );
  };

  render();
})();
