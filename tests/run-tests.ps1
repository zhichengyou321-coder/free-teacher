$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$passed = 0
$failed = 0

function Assert-Spec($name, [bool]$cond, $detail = '') {
  if ($cond) {
    Write-Host "[PASS] $name" -ForegroundColor Green
    $script:passed++
  } else {
    Write-Host "[FAIL] $name $detail" -ForegroundColor Red
    $script:failed++
  }
}

Write-Host "=== 隨心所欲的小學老師（日光國民小學 v3.0・84 場景版）自動化規格驗證 ===" -ForegroundColor Cyan

# 1. Required files exist
$files = @(
  'index.html',
  'css/style.css',
  'vendor/three.module.min.js',
  'js/audio.js',
  'js/cases.js',
  'js/cases_part1.js',
  'js/cases_part2.js',
  'js/cases_part3.js',
  'js/cases_part4.js',
  'js/scene.js',
  'js/game.js',
  'serve.ps1',
  'README.md'
)
foreach ($f in $files) {
  Assert-Spec "必要檔案存在: $f" (Test-Path (Join-Path $root $f) -PathType Leaf)
}

$html   = [System.IO.File]::ReadAllText((Join-Path $root 'index.html'), [System.Text.Encoding]::UTF8)
$css    = [System.IO.File]::ReadAllText((Join-Path $root 'css/style.css'), [System.Text.Encoding]::UTF8)
$cases  = [System.IO.File]::ReadAllText((Join-Path $root 'js/cases.js'), [System.Text.Encoding]::UTF8)
$part1  = [System.IO.File]::ReadAllText((Join-Path $root 'js/cases_part1.js'), [System.Text.Encoding]::UTF8)
$part2  = [System.IO.File]::ReadAllText((Join-Path $root 'js/cases_part2.js'), [System.Text.Encoding]::UTF8)
$part3  = [System.IO.File]::ReadAllText((Join-Path $root 'js/cases_part3.js'), [System.Text.Encoding]::UTF8)
$part4  = [System.IO.File]::ReadAllText((Join-Path $root 'js/cases_part4.js'), [System.Text.Encoding]::UTF8)
$allCases = $part1 + "`n" + $part2 + "`n" + $part3 + "`n" + $part4
$scene  = [System.IO.File]::ReadAllText((Join-Path $root 'js/scene.js'), [System.Text.Encoding]::UTF8)
$game   = [System.IO.File]::ReadAllText((Join-Path $root 'js/game.js'), [System.Text.Encoding]::UTF8)

# 2. Exactly 84 distinct scenarios (unique IDs & unique situations) across 7 required themes (12 each)
$idMatches = [regex]::Matches($allCases, "id:\s*'([^']+)'")
$uniqueIds = @($idMatches | ForEach-Object { $_.Groups[1].Value } | Select-Object -Unique)
Assert-Spec "劇情腳本總數正好 84 種不重複 ID (實際總數 $($idMatches.Count) / 不重複 $($uniqueIds.Count))" ($idMatches.Count -eq 84 -and $uniqueIds.Count -eq 84)

$sitMatches = [regex]::Matches($allCases, "situation:\s*'([^']+)'")
$uniqueSits = @($sitMatches | ForEach-Object { $_.Groups[1].Value } | Select-Object -Unique)
Assert-Spec "全部 84 種場景事件描述完全不重複 (不重複 $($uniqueSits.Count) 種)" ($uniqueSits.Count -eq 84)

$subjects = @(
  @{ key = 'science'; label = '自然科' },
  @{ key = 'social';  label = '社會科' },
  @{ key = 'music';   label = '音樂科' },
  @{ key = 'chinese'; label = '國文科' },
  @{ key = 'pe';      label = '體育科' },
  @{ key = 'guard';   label = '上學導護' },
  @{ key = 'lunch';   label = '午餐時間' }
)
foreach ($s in $subjects) {
  $cnt = ([regex]::Matches($allCases, "subject:\s*'$($s.key)'")).Count
  Assert-Spec "主題 [$($s.label)] 收錄 12 種場景 (實際 $cnt 種)" ($cnt -eq 12 -and $cases.Contains($s.label) -and $html.Contains("$($s.label) (12)"))
}

# 3. Three Student Severity Tiers (天使 / 調皮 / 惡劣) + 3D Halo
$angelCnt = ([regex]::Matches($allCases, "category:\s*'angel'")).Count
$naughtyCnt = ([regex]::Matches($allCases, "category:\s*'naughty'")).Count
$badCnt = ([regex]::Matches($allCases, "category:\s*'bad_student'")).Count
Assert-Spec "學生分為『天使 ($angelCnt)』『調皮 ($naughtyCnt)』『惡劣 ($badCnt)』三級且天使具備 3D 光環" (
  $angelCnt -ge 14 -and $naughtyCnt -ge 20 -and $badCnt -ge 20 -and
  $cases.Contains('天使學生') -and $cases.Contains('調皮學生') -and $cases.Contains('惡劣學生') -and
  $scene.Contains('haloRing') -and $css.Contains('.role-tag.angel')
)

# 4. Copy updates: 老師說了算封面 / 親自物理感化! / 離開講桌開打 / 聯絡簿 / 日光國民小學 / 四點準時下班 / 隔天上班
Assert-Spec "封面改名為『老師說了算』、移除條列規格標籤，並加入幽默教師紓壓註解" (
  $html.Contains('>老師說了算</h1>') -and $html.Contains('start-story-note') -and $html.Contains('紓壓') -and
  -not $html.Contains('start-feature-pills') -and -not $html.Contains('84 種七大主題事件')
)
Assert-Spec "班級改採特色『XX班』命名（含春風／希望籽等家族班名），不再使用幾年幾班" (
  $game.Contains('春風') -and $game.Contains('希望籽') -and
  -not $html.Contains('start-input-grade') -and -not $html.Contains('input-grade') -and
  -not $html.Contains('幾年幾班') -and -not $html.Contains('五年三班') -and -not $scene.Contains('五年三班')
)
Assert-Spec "已改為『親自物理感化！』且無舊文案" (
  $html.Contains('親自物理感化！') -and -not $html.Contains('親自感化！') -and -not $html.Contains('敲擊講桌木牌裁決')
)
Assert-Spec "點選【離開講桌開打】前隱藏戰鬥介面、聯絡簿簡寫、無綁定機制" (
  $html.Contains('離開講桌開打') -and -not $html.Contains('離席開打') -and
  $html.Contains('📁 聯絡簿') -and -not $html.Contains('聯絡簿檔案') -and
  -not $html.Contains('grapple-banner') -and -not $game.Contains('grappleCount')
)
Assert-Spec "日光國民小學＋四點準時下班＋移除從這一幕重來並改為隔天上班" (
  $scene.Contains('日 光 國 民 小 學') -and $game.Contains('四點準時下班！') -and
  -not $html.Contains('5:00') -and -not $game.Contains('5:00') -and
  -not $html.Contains('從這一幕重來') -and -not $html.Contains('從頭再來') -and $html.Contains('隔天上班')
)

# 5. Redesigned speaker header (no redundant role parentheses) & Option 2 -> 罰跪寫悔過書
$hasRedundantParen = [regex]::IsMatch($allCases + $html, '（(?:天使學生|調皮學生|惡劣學生|白目同事|恐龍家長)')
Assert-Spec "角色頭銜已重新設計，不再於括弧內重複顯示（天使學生／惡劣學生等）" (
  -not $hasRedundantParen -and $game.Contains('speaker-name') -and $game.Contains('speaker-meta')
)

$hasOldErase = ($html + $cases + $allCases + $scene + $game).Contains('擦掉作業重寫') -or $cases.Contains('擦掉重寫') -or $scene.Contains('擦掉重寫')
Assert-Spec "選項 2 已全面改為『罰跪寫悔過書』與 3D 悔過書道具，且無殘留舊文字" (
  -not $hasOldErase -and $html.Contains('罰跪寫悔過書') -and $cases.Contains('罰跪寫悔過書') -and
  $cases.Contains('罰跪悔過') -and $scene.Contains('createRepentanceLetterProps') -and $scene.Contains('悔 過 書')
)

# 6. All 5 custom unobstructed verdict 3D animations & non-blocking verdict UI & root project preserved
Assert-Spec "具備五大專屬 3D 裁決演出（自由下課跳舞歡呼、罰跪寫悔過書、踢生態池、搧耳光附近倒地冒星、退學拖出校門外）" (
  $game.Contains("vs.type === 'free'") -and $game.Contains('老師萬歲！！') -and $scene.Contains("mood === 'happy'") -and
  $game.Contains("vs.type === 'slap'") -and $scene.Contains('starOrbitRing') -and
  $scene.Contains('createRepentanceLetterProps') -and $scene.Contains('doorPondBounds') -and $scene.Contains('outsideSidewalk')
)
Assert-Spec "裁決演出期間介面不遮擋學生（右側停靠快報、底部自動收合、印章上移）" (
  $css.Contains('body.in-verdict #desk-hud') -and $css.Contains('right: 16px;') -and $css.Contains('top: 14%;') -and
  $game.Contains("document.body.classList.add('in-verdict')")
)
Assert-Spec "移除鎖定與轉身按鈕，離開講桌開打切換為第三人稱長髮淡粉長裙女老師＋粉紅蝴蝶結＋粉紅塑膠拖鞋＋綠色聯絡簿大招 (v1.8)" (
  $html.Contains('css/style.css?v=1.8') -and $html.Contains('js/game.js?v=1.8') -and $html.Contains('__AUTO_START_QUEUED__') -and
  -not $html.Contains('btn-lock-target') -and -not $html.Contains('btn-turn-180') -and -not $html.Contains('camera-quick-bar') -and
  -not $css.Contains('#camera-quick-bar') -and $html.Contains('slider-sens') -and
  $scene.Contains('createTeacherAvatar') -and $scene.Contains('hairCascade') -and $scene.Contains('skirtGroup') -and
  $scene.Contains('0xf9a8d4') -and $scene.Contains('pinkBowGroup') -and
  $scene.Contains('createContactBookMesh') -and $scene.Contains('家庭') -and $scene.Contains('0xec4899') -and
  $game.Contains('createTeacherAvatar') -and $game.Contains('createContactBookMesh') -and
  $game.Contains('綠色聯絡簿風暴') -and $game.Contains('playerFacingYaw') -and $game.Contains('computeThirdPersonCameraDist') -and
  $css.Contains('touch-action: pan-y;') -and $css.Contains('touch-action: manipulation;') -and
  $game.Contains('createSafeRenderer') -and $game.Contains('lookVelYaw') -and $game.Contains('pointercancel')
)

Assert-Spec "結算畫面【隔天上班】返回主頁面，主頁面重設為醒目客製班牌區並更新副標文案" (
  $html.Contains('start-class-studio') -and $html.Contains('doorplate-live') -and $html.Contains('class-quick-chips') -and
  $html.Contains('客製你的專屬班級名稱') -and $html.Contains('現實教室忍很久了？今天所有人任妳處置，四點準時下班！') -and
  $css.Contains('.start-hero-board') -and $game.Contains("dom.btnRestart.addEventListener('click'") -and $game.Contains('showPreGameClassPrompt()')
)

Assert-Spec "移動同時可進行多指／連發攻擊，且老師攻擊冷卻時間全面減半 (0.11 / 0.275 / 0.36)" (
  $game.Contains('const SLAP_CD = 0.11') -and $game.Contains('const THROW_CD = 0.275') -and $game.Contains('const KICK_CD = 0.36') -and
  $game.Contains('bindActionButton') -and $game.Contains('slapHold') -and $css.Contains('touch-action: none;')
)

# 7. Backward-hop dodge, 50% reduced enemy AoE radius, Boss HP guaranteed 0% on final blow, 50+ unique student taunts & apology hit lines
$tauntBlock = [regex]::Match($cases, '(?s)export const BRAWL_STUDENT_TAUNTS = \[(.*?)\];').Groups[1].Value
$tauntLines = @([regex]::Matches($tauntBlock, "'([^']+)'") | ForEach-Object { $_.Groups[1].Value })
$uniqueTaunts = @($tauntLines | Select-Object -Unique)
Assert-Spec "離開講桌開打學生挑釁語錄至少 50 種完全不重複 (實際 $($uniqueTaunts.Count) 種) 且被擊中改說道歉求饒" (
  $uniqueTaunts.Count -ge 50 -and $tauntLines.Count -eq $uniqueTaunts.Count -and
  $cases.Contains('老師對不起我錯了！！') -and $cases.Contains('嗚嗚饒了我吧我馬上寫作業！') -and
  $game.Contains('pickUniqueLine') -and $game.Contains('BRAWL_STUDENT_TAUNTS')
)
Assert-Spec "閃躲改為往後跳、敵人紅圈攻擊範圍縮小 50% (1.05 / 1.6)、Boss 最後一擊血條歸零" (
  $game.Contains('multiplyScalar(-1)') -and $game.Contains('ENEMY_AOE_RADIUS = 1.05') -and $game.Contains('BOSS_AOE_RADIUS = 1.6') -and
  $game.Contains('n.hp = Math.max(0, n.hp - dmg)') -and $game.Contains("dom.bossHpFill.style.width = '0%'")
)
Assert-Spec "原有根目錄《教室無雙》專案完整保留未受覆蓋" (Test-Path (Join-Path (Split-Path -Parent $root) 'index.html') -PathType Leaf)

Write-Host "`n======================================" -ForegroundColor Cyan
Write-Host "測試總結: PASS=$passed, FAIL=$failed" -ForegroundColor $(if ($failed -eq 0) { 'Green' } else { 'Red' })
if ($failed -gt 0) { exit 1 } else { exit 0 }
