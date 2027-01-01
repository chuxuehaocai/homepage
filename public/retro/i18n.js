import { createTranslator } from '../i18n.js';

export const t = createTranslator({
  '游戏列表': ['遊戲列表', 'ゲーム一覧', 'Game list'],
  '日落飞驰': ['日落飛馳', '夕暮れドリフト', 'Solar Drift'],
  '月下花开': ['月下花開', '月夜の花', 'Moon Bloom'],
  '星雨': ['星雨', '流星群', 'Starfall'],
  '果园': ['果園', '果樹園', 'Orchard'],
  '启动 DOSBox': ['啟動 DOSBox', 'DOSBox を起動', 'Start DOSBox'],
  '启动': ['啟動', '起動', 'Start'],
  '启动设置': ['啟動設定', '起動設定', 'Startup settings'],
  'A: 软盘': ['A: 磁片', 'A: フロッピー', 'A: Floppy'],
  'B: 软盘': ['B: 磁片', 'B: フロッピー', 'B: Floppy'],
  'C: 文件': ['C: 檔案', 'C: ファイル', 'C: Files'],
  'C: 目录': ['C: 資料夾', 'C: フォルダー', 'C: Folder'],
  'D: 光盘': ['D: 光碟', 'D: CD-ROM', 'D: CD-ROM'],
  '选择文件': ['選擇檔案', 'ファイルを選択', 'Choose file'],
  '选择多个文件': ['選擇多個檔案', 'ファイルを複数選択', 'Choose files'],
  '选择目录': ['選擇資料夾', 'フォルダーを選択', 'Choose folder'],
  '已选 {count} 个文件': ['已選 {count} 個檔案', '{count} 個のファイルを選択中', '{count} files selected'],
  '启动方式': ['開機方式', '起動方法', 'Boot from'],
  '内置 DOS': ['內建 DOS', '内蔵 DOS', 'Built-in DOS'],
  '从 A: 引导': ['從 A: 開機', 'A: から起動', 'Drive A:'],
  '内存': ['記憶體', 'メモリ', 'Memory'],
  'CPU 周期': ['CPU 週期', 'CPU サイクル', 'CPU cycles'],
  '自动': ['自動', '自動', 'Auto'],
  '最大': ['最大', '最大', 'Max'],
  'A: 为空时创建 1.44 MB 软盘': [
    'A: 空白時建立 1.44 MB 磁片',
    'A: が空なら 1.44 MB のフロッピーを作成',
    'Create a 1.44 MB floppy if A: is empty',
  ],
  '文件仅在本机使用，合计最多 256 MB。从 A: 引导时，虚拟 C: 和 D: 不可用。': [
    '檔案僅在本機使用，合計最多 256 MB。從 A: 開機時無法使用虛擬磁碟機 C: 和 D:。',
    'ファイルはこの端末でのみ使用します（合計 256 MB まで）。A: から起動すると、仮想ドライブ C: と D: は使えません。',
    'Files stay on this device, up to 256 MB in total. Booting from A: disables virtual drives C: and D:.',
  ],
  '重置': ['重設', 'リセット', 'Reset'],
  '按设置启动': ['依設定啟動', 'この設定で起動', 'Start with settings'],
  '拖入 .nes 文件': ['拖入 .nes 檔案', '.nes ファイルをドロップ', 'Drop a .nes file'],
  '选择 ROM': ['選擇 ROM', 'ROM を選択', 'Choose ROM'],
  '许可': ['授權條款', 'ライセンス', 'Licenses'],
  'ROM 仅在本机运行，部分芯片不兼容。': [
    'ROM 僅在本機執行，部分晶片不相容。',
    'ROM はこの端末でのみ動作します。一部のチップには対応していません。',
    'ROMs run locally. Some cartridge chips are unsupported.',
  ],
  'GPL-2.0 源码': ['GPL-2.0 原始碼', 'GPL-2.0 ソースコード', 'GPL-2.0 source code'],

  '暂停': ['暫停', '一時停止', 'Pause'],
  '继续': ['繼續', '再開', 'Resume'],
  '已暂停': ['已暫停', '一時停止中', 'Paused'],
  '重来': ['重玩', 'やり直す', 'Restart'],
  '重启': ['重新啟動', '再起動', 'Reboot'],
  '关闭': ['關閉', '閉じる', 'Close'],
  '游戏画面': ['遊戲畫面', 'ゲーム画面', 'Game screen'],
  '触屏手柄': ['觸控手把', 'タッチ操作', 'Touch controls'],
  '空格': ['空白鍵', 'スペース', 'Space'],
  '用': ['用', '使う', 'Use'],
  '攻': ['攻', '攻撃', 'Fire'],
  '载入中…': ['載入中…', '読み込み中…', 'Loading…'],
  '下载中 {progress}%': ['下載中 {progress}%', 'ダウンロード中 {progress}%', 'Downloading {progress}%'],
  '正在启动 Freedoom…': ['正在啟動 Freedoom…', 'Freedoom を起動中…', 'Starting Freedoom…'],
  'DOSBox 命令行': ['DOSBox 命令列', 'DOSBox コマンドライン', 'DOSBox command line'],
  '点击画面使用键盘和鼠标。重启或关闭前请导出文件，修改不会自动保存。': [
    '點選畫面以使用鍵盤和滑鼠。變更不會自動儲存，請在重新啟動或關閉前匯出檔案。',
    '画面をクリックするとキーボードとマウスが使えます。変更は自動保存されないため、再起動や終了の前にファイルを書き出してください。',
    'Click the screen to use the keyboard and mouse. Export your files before restarting or closing. Changes aren’t saved automatically.',
  ],
  '← → 移动 · 空格开始或发球': [
    '← → 移動 · 空白鍵開始或發球',
    '← → で移動 · スペースで開始またはサーブ',
    '← → to move · Space to start or serve',
  ],
  '方向键移动 · X / Z 对应 A / B · 回车 Start · Shift Select': [
    '方向鍵移動 · X / Z 對應 A / B · Enter 開始 · Shift 選擇',
    '矢印キーで移動 · X / Z で A / B · Enter でスタート · Shift でセレクト',
    'Arrow keys to move · X / Z for A / B · Enter for Start · Shift for Select',
  ],
  'Esc 菜单 · 回车确认 · 方向键移动 · Ctrl 攻击 · 空格互动 · Shift 奔跑': [
    'Esc 選單 · Enter 確認 · 方向鍵移動 · Ctrl 攻擊 · 空白鍵互動 · Shift 奔跑',
    'Esc でメニュー · Enter で決定 · 矢印キーで移動 · Ctrl で攻撃 · スペースで使う · Shift でダッシュ',
    'Esc for menu · Enter to confirm · Arrows to move · Ctrl to fire · Space to interact · Shift to run',
  ],
  '播放器加载失败，请刷新后重试。': [
    '播放器載入失敗，請重新整理後再試。',
    'プレイヤーを読み込めませんでした。ページを再読み込みしてください。',
    'Couldn’t load the player. Refresh the page and try again.',
  ],
  '游戏文件加载失败，请稍后重试。': [
    '遊戲檔案載入失敗，請稍後再試。',
    'ゲームファイルを読み込めませんでした。しばらくしてからもう一度お試しください。',
    'Couldn’t load the game file. Try again later.',
  ],
  '启动失败，请刷新页面后重试。': [
    '啟動失敗，請重新整理頁面後再試。',
    '起動できませんでした。ページを再読み込みしてください。',
    'Couldn’t start. Refresh the page and try again.',
  ],
  '请选择不超过 8 MB 的 .nes 文件。': [
    '請選擇不超過 8 MB 的 .nes 檔案。',
    '8 MB 以下の .nes ファイルを選択してください。',
    'Choose a .nes file up to 8 MB.',
  ],
  '无法读取卡带，请选择完整、未压缩的 .nes 文件。': [
    '無法讀取卡匣，請選擇完整且未壓縮的 .nes 檔案。',
    'カートリッジを読み取れません。完全な未圧縮の .nes ファイルを選択してください。',
    'Couldn’t read the cartridge. Choose a complete, uncompressed .nes file.',
  ],
  '无法载入此卡带，请检查 ROM 格式或芯片兼容性。': [
    '無法載入此卡匣，請檢查 ROM 格式或晶片相容性。',
    'カートリッジを読み込めません。ROM 形式とチップの互換性を確認してください。',
    'Couldn’t load the cartridge. Check the ROM format and chip compatibility.',
  ],
  '卡带运行出错，请尝试其他 ROM。': [
    '卡匣執行時發生錯誤，請嘗試其他 ROM。',
    'カートリッジでエラーが発生しました。別の ROM をお試しください。',
    'Cartridge error. Try another ROM.',
  ],
  '卡带运行出错，已停用金手指。请点击重来。': [
    '卡匣執行時發生錯誤，已停用金手指。請點選重玩。',
    'エラーが発生したためチートを無効にしました。「やり直す」を押してください。',
    'Cartridge error. Cheats have been disabled. Select Restart.',
  ],

  '金手指': ['金手指', 'チート', 'Cheats'],
  '金手指代码': ['金手指代碼', 'チートコード', 'Cheat code'],
  'Game Genie 或 地址:数值': ['Game Genie 或 位址:數值', 'Game Genie または アドレス:値', 'Game Genie or address:value'],
  '添加': ['新增', '追加', 'Add'],
  '删除': ['刪除', '削除', 'Remove'],
  '删除 {code}': ['刪除 {code}', '{code} を削除', 'Remove {code}'],
  '锁定三颗心': ['鎖定三顆心', 'ハートを 3 個に固定', 'Keep three hearts'],
  '慢速移动': ['慢速移動', 'ゆっくり移動', 'Slow movement'],
  '添加示例 · {name} {code}': ['新增範例 · {name} {code}', '例を追加 · {name} {code}', 'Add example · {name} {code}'],
  '金手指 · 已启用 {count} 条': ['金手指 · 已啟用 {count} 條', 'チート · {count} 件有効', 'Cheats · {count} active'],
  'Game Genie：6 或 8 位。十六进制：AAAA:VV、AAAA:VV?CC、AAAA-01-VV。CC 为原值。': [
    'Game Genie 為 6 或 8 碼。十六進位格式為 AAAA:VV、AAAA:VV?CC、AAAA-01-VV。CC 為原值。',
    'Game Genie は 6 桁または 8 桁。16 進数は AAAA:VV、AAAA:VV?CC、AAAA-01-VV に対応。CC は元の値です。',
    'Use 6 or 8 characters for Game Genie. Hex formats include AAAA:VV, AAAA:VV?CC and AAAA-01-VV. CC is the original value.',
  ],
  '重来保留代码，关闭清空。停用后可能需重来才能恢复数值。': [
    '重玩會保留代碼，關閉時清空。停用後可能需要重玩才能恢復數值。',
    'やり直してもコードは残ります。閉じると消去されます。無効にした後は、値を戻すためにやり直しが必要な場合があります。',
    'Restarting keeps codes. Closing clears them. You may need to restart to restore values after disabling a code.',
  ],
  '请输入 6 或 8 位 Game Genie 码，或十六进制地址码。': [
    '請輸入 6 或 8 碼的 Game Genie 代碼，或十六進位位址碼。',
    '6 桁か 8 桁の Game Genie コード、または 16 進数のアドレスコードを入力してください。',
    'Enter a 6- or 8-character Game Genie code or a hexadecimal address code.',
  ],
  '地址范围为 RAM 0000–07FF 或 ROM 8000–FFFF。': [
    '位址範圍為 RAM 0000–07FF 或 ROM 8000–FFFF。',
    'アドレスの範囲は RAM 0000–07FF または ROM 8000–FFFF です。',
    'Use RAM addresses 0000–07FF or ROM addresses 8000–FFFF.',
  ],
  '这条金手指已在列表中。': ['這條金手指已在清單中。', 'このコードはすでに登録されています。', 'This cheat is already in the list.'],

  '发送到 DOS 的键盘输入': ['傳送到 DOS 的鍵盤輸入', 'DOS に送るキー入力', 'Keyboard input for DOS'],
  'DOS 命令': ['DOS 指令', 'DOS コマンド', 'DOS command'],
  '发送': ['傳送', '送信', 'Send'],
  '全屏': ['全螢幕', '全画面', 'Fullscreen'],
  '换盘': ['換片', 'ディスク交換', 'Swap disk'],
  '导出': ['匯出', '書き出し', 'Export'],
  '请先回到空白的 DOS 提示符。换盘后仍可导出原镜像。': [
    '請先回到空白的 DOS 提示字元。換片後仍可匯出原映像檔。',
    'まず入力のない DOS プロンプトに戻ってください。交換後も元のイメージを書き出せます。',
    'Return to an empty DOS prompt first. You can still export the original image after swapping disks.',
  ],
  '软驱': ['磁碟機', 'フロッピードライブ', 'Floppy drive'],
  '软盘镜像': ['磁片映像檔', 'フロッピーイメージ', 'Floppy image'],
  '挂载': ['掛載', 'マウント', 'Mount'],
  '选择要导出的文件': ['選擇要匯出的檔案', '書き出すファイルを選択', 'Choose a file to export'],
  '下载': ['下載', 'ダウンロード', 'Download'],
  'DOSBox 已退出。': ['DOSBox 已結束。', 'DOSBox が終了しました。', 'DOSBox has closed.'],
  '{letter}: 请选择标准大小的原始软盘镜像，例如 720 KB 或 1.44 MB。': [
    '{letter}: 請選擇標準大小的原始磁片映像檔，例如 720 KB 或 1.44 MB。',
    '{letter}: 720 KB や 1.44 MB など、標準サイズのフロッピーイメージを選択してください。',
    '{letter}: Choose a standard raw floppy image, such as 720 KB or 1.44 MB.',
  ],
  '请为 A: 选择可引导的软盘镜像。': [
    '請為 A: 選擇可開機的磁片映像檔。',
    'A: に起動可能なフロッピーイメージを選択してください。',
    'Choose a bootable floppy image for A:.',
  ],
  '请检查目录和文件名。': ['請檢查資料夾和檔案名稱。', 'フォルダー名とファイル名を確認してください。', 'Check the folder and file names.'],
  'C: 文件名重复或已保留，请重命名 {path}。': [
    'C: 檔名重複或已保留，請重新命名 {path}。',
    'C: ファイル名が重複しているか予約されています。{path} の名前を変更してください。',
    'C: Duplicate or reserved filename. Rename {path}.',
  ],
  '所选文件总计超过 256 MB，请减少文件。': [
    '所選檔案合計超過 256 MB，請減少檔案。',
    '合計が 256 MB を超えています。ファイルを減らしてください。',
    'The selected files exceed 256 MB in total. Choose fewer files.',
  ],
  '命令只支持英文、数字和半角符号。': [
    '指令僅支援英文、數字和半形符號。',
    'コマンドには半角英数字と半角記号のみ使用できます。',
    'Use only ASCII letters, numbers, spaces and symbols in commands.',
  ],
  '正在换盘…': ['正在換片…', 'ディスクを交換中…', 'Swapping disks…'],
  '{letter}: 新镜像为 {path}，请查看 DOS 挂载结果。': [
    '{letter}: 新映像檔為 {path}，請查看 DOS 掛載結果。',
    '{letter}: 新しいイメージは {path} です。DOS でマウント結果を確認してください。',
    '{letter}: The new image is {path}. Check the mount result in DOS.',
  ],
  '先在 DOS 中保存并关闭文件，再下载副本。': [
    '請先在 DOS 中儲存並關閉檔案，再下載副本。',
    'コピーをダウンロードする前に、DOS でファイルを保存して閉じてください。',
    'Save and close files in DOS before downloading a copy.',
  ],
  '当前没有可导出的文件。': ['目前沒有可匯出的檔案。', '書き出せるファイルがありません。', 'No files to export.'],
  '读取目录失败，请重试。': ['讀取目錄失敗，請再試一次。', 'フォルダーを読み込めませんでした。もう一度お試しください。', 'Couldn’t read the folder. Try again.'],
  '下载失败，请刷新文件清单。': ['下載失敗，請重新整理檔案清單。', 'ダウンロードに失敗しました。一覧を更新してください。', 'Download failed. Refresh the file list.'],
});

// Keep the source and parameters so a visible setup error can change languages.
export class ArcadeError extends Error {
  constructor(source, values) {
    super();
    this.source = source;
    this.values = values;
  }

  get message() {
    return t(this.source, this.values);
  }
}
