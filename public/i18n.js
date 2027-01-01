export const languages = {
  'zh-CN': '简体中文',
  'zh-TW': '繁體中文',
  ja: '日本語',
  en: 'English',
};

export function preferredLanguage(preferences) {
  for (const tag of preferences) {
    const parts = tag.toLowerCase().split('-');
    if (parts[0] === 'ja' || parts[0] === 'en') return parts[0];
    if (parts[0] === 'zh') {
      if (parts.includes('hans')) return 'zh-CN';
      return parts.some(part => ['hant', 'tw', 'hk', 'mo'].includes(part)) ? 'zh-TW' : 'zh-CN';
    }
  }
  return 'zh-CN';
}

// The original Simplified Chinese copy doubles as the no-script fallback.
// Each row supplies Traditional Chinese, Japanese and English in that order.
const columns = { 'zh-TW': 0, ja: 1, en: 2 };

export function createTranslator(messages) {
  return (source, values) => {
    const language = globalThis.document?.documentElement.lang;
    const translation = messages[source]?.[columns[language]] ?? source;
    if (!values) return translation;
    return translation.replace(/\{(\w+)\}/g, (_, key) => values[key]);
  };
}

export const t = createTranslator({
  '初雪的主页': ['初雪的首頁', '初雪のホームページ', 'Chuxue’s homepage'],
  '返回首页': ['回到首頁', 'ホームに戻る', 'Back to home'],
  '主导航': ['主選單', 'メインナビゲーション', 'Main navigation'],
  '首页': ['首頁', 'ホーム', 'Home'],
  '文章': ['文章', '記事', 'Posts'],
  '图床': ['圖庫', '画像', 'Images'],
  '游戏': ['遊戲', 'ゲーム', 'Games'],
  '友链': ['友站', 'リンク', 'Friends'],
  '状态': ['狀態', '稼働状況', 'Status'],
  '切换到亮色模式': ['切換至淺色模式', 'ライトモードに切り替える', 'Switch to light mode'],
  '切换到暗色模式': ['切換至深色模式', 'ダークモードに切り替える', 'Switch to dark mode'],
  '语言': ['語言', '言語', 'Language'],
  '切换语言': ['切換語言', '言語を切り替える', 'Change language'],

  '初雪 / chuxuehaocai 的个人主页。喜欢听歌、打舞萌，偶尔写点杂谈。': [
    '初雪 / chuxuehaocai 的個人首頁。喜歡聽歌、打 maimai，偶爾寫點雜談。',
    '初雪 / chuxuehaocai のホームページ。音楽を聴いたり、maimai で遊んだり、たまに雑談を書いたり。',
    'Chuxue / chuxuehaocai. I listen to music, play maimai, and write the occasional post.',
  ],
  '关于我': ['關於我', '自己紹介', 'About me'],
  '至于我是个怎么样的人，': ['至於我是個怎麼樣的人，', '私がどんな人かって？', 'What kind of person am I? '],
  '这个问题建议您问一下您自己。': ['這個問題建議您問問自己。', 'ご自身に聞いてみてください。', 'I’d suggest asking yourself.'],
  '毕竟您觉得我怎么样，': ['畢竟您覺得我怎麼樣，', 'だって、あなたが思う私が、', 'After all, whoever you think I am '],
  '我在您那儿就是什么样的。嗯对。': ['我在您那兒就是什麼樣的。嗯對。', 'あなたにとっての私ですから。うん。', 'is who I am to you. Yep.'],
  '联系方式': ['聯絡方式', '連絡先', 'Contact'],
  '邮箱': ['信箱', 'メール', 'Email'],
  '关于本人是如何': ['關於本人是如何', 'どうしてこうも', 'How I managed to '],
  '把事情搞得这么麻烦的': ['把事情搞得這麼麻煩的', '面倒なことになったのか', 'make things so complicated'],
  '最喜欢的编程语言是': ['最喜歡的程式語言是', 'いちばん好きなプログラミング言語は', 'My favorite programming language is'],
  '。': ['。', '。', '.'],
  '开发环境': ['開發環境', '開発環境', 'Dev setup'],
  '关掉 Codex 之后': ['關掉 Codex 之後', 'Codex を閉じたら', 'After I close Codex'],
  '听 millsage，打舞萌，玩《世界计划》。喜欢': [
    '聽 millsage、打 maimai、玩《世界計畫》。喜歡',
    'millsage を聴いたり、maimai やプロセカで遊んだり。推しは',
    'I listen to millsage and play maimai and Project SEKAI. I’m a fan of',
  ],
  '。偶尔写点杂谈。': ['。偶爾寫點雜談。', '。たまに雑談も書きます。', '. I write the occasional post, too.'],
  '最新文章': ['最新文章', '最新の記事', 'Latest posts'],
  '切换字符动物': ['切換字元動物', 'アスキーアートの動物を切り替える', 'Show another ASCII animal'],
  '友情链接': ['友情連結', '相互リンク', 'Friends'],
  '介绍章节': ['自我介紹章節', '自己紹介の目次', 'Profile sections'],
  '日常': ['日常', '日常', 'Daily life'],
  '回到顶部': ['回到頂端', 'ページの先頭へ', 'Back to top'],

  '初雪的手记': ['初雪的手記', '初雪の手記', 'Chuxue’s notebook'],
  '初雪的文章与随笔。': ['初雪的文章與隨筆。', '初雪の記事とエッセイ。', 'Posts and essays by Chuxue.'],
  '最近文章': ['近期文章', '最近の記事', 'Recent posts'],
  '搜索文章': ['搜尋文章', '記事を検索', 'Search posts'],
  '清空搜索': ['清除搜尋內容', '検索をクリア', 'Clear search'],
  '无结果': ['找不到結果', '該当なし', 'No results'],
  '文章分类': ['文章分類', '記事のカテゴリー', 'Post categories'],
  '全部': ['全部', 'すべて', 'All'],
  '杂谈': ['雜談', '雑談', 'Talk'],
  '随笔': ['隨筆', '随筆', 'Essays'],
  '逆向': ['逆向', '解析', 'RE'],
  '其他': ['其他', 'その他', 'Other'],
  '暂无文章': ['目前沒有文章', 'まだ記事がありません', 'No posts yet'],
  '文章目录': ['文章目錄', '記事の目次', 'Table of contents'],
  '目录': ['目錄', '目次', 'Contents'],
  '文章开头': ['文章開頭', '記事の先頭', 'Top of post'],
  '返回列表': ['返回文章列表', '記事一覧に戻る', 'Back to posts'],
  '评论': ['留言', 'コメント', 'Comments'],
  '请安装 giscus App 并重新构建，或设置 GISCUS_CATEGORY_ID。': [
    '請安裝 giscus App 並重新建置，或設定 GISCUS_CATEGORY_ID。',
    'giscus App をインストールして再ビルドするか、GISCUS_CATEGORY_ID を設定してください。',
    'Install the giscus app and rebuild, or set GISCUS_CATEGORY_ID.',
  ],

  '博客的图片目录，按 /images/ 路径直接引用。': [
    '部落格的圖片目錄，可透過 /images/ 路徑直接引用。',
    'ブログの画像一覧。/images/ 以下のパスで直接参照できます。',
    'Images from the blog, available directly under /images/.',
  ],
  '搜索文件名': ['搜尋檔名', 'ファイル名で検索', 'Search filenames'],
  '复制图片链接': ['複製圖片連結', '画像のリンクをコピー', 'Copy image link'],
  '复制 {name} 的链接': ['複製 {name} 的連結', '{name} のリンクをコピー', 'Copy link to {name}'],
  '已复制': ['已複製', 'コピーしました', 'Copied'],
  '请复制选中的链接': ['請複製選取的連結', '選択したリンクをコピーしてください', 'Copy the selected link'],
  '引用': ['引用', '埋め込み', 'Embed'],
  '暂无图片': ['目前沒有圖片', 'まだ画像がありません', 'No images yet'],

  '复古游戏厅': ['復古遊戲廳', 'レトロゲーム', 'Retro arcade'],
  '搜索游戏': ['搜尋遊戲', 'ゲームを検索', 'Search games'],
  '在线玩 DOS 和 FC 小游戏，启动 DOSBox，挂载本地软盘、光盘或载入 NES ROM。': [
    '線上遊玩 DOS 和 FC 遊戲，啟動 DOSBox，掛載本機磁片、光碟或載入 NES ROM。',
    'DOS・ファミコンのゲームをブラウザーで。DOSBox の起動、フロッピーや CD のマウント、NES ROM の読み込みに対応。',
    'Play DOS and NES games, start DOSBox, mount local disk images, or load a NES ROM.',
  ],
});

const counts = {
  posts: ['{n} 篇', '{n} 篇', '{n} 件', 'post', 'posts'],
  images: ['{n} 张', '{n} 張', '{n} 枚', 'image', 'images'],
  games: ['{n} 款', '{n} 款', '{n} 本', 'game', 'games'],
  views: ['阅读 {n} 次', '瀏覽 {n} 次', '{n} 回閲覧', 'view', 'views'],
};

export function formatCount(type, count) {
  const lang = document.documentElement.lang;
  const number = count.toLocaleString(lang);
  const formats = counts[type];
  if (lang === 'en') return number + ' ' + formats[count === 1 ? 3 : 4];
  return formats[Object.keys(languages).indexOf(lang)].replace('{n}', number);
}
