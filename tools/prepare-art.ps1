# Makes the game-ready pictures in art/ from the originals in images/.
# The originals are big PNGs (about 40 MB in all). This shrinks them to JPEGs
# (a few MB in all) so the game loads fast and fits in the iPad's offline copy.
# It also prints the bingo night poster onto the blank poster in intro-2.
#
# Run it again after changing or adding a picture in images/:
#   powershell -ExecutionPolicy Bypass -File tools\prepare-art.ps1

Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$src = Join-Path $root 'images'
$dst = Join-Path $root 'art'
New-Item -ItemType Directory -Force $dst | Out-Null

$jpeg = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$params = New-Object System.Drawing.Imaging.EncoderParameters 1
$params.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), ([long]82)

# Scale `img` to fill w x h, trimming the edges evenly, and save as JPEG.
function Save-Fitted($img, [int]$w, [int]$h, [string]$name) {
  $scale = [math]::Max($w / $img.Width, $h / $img.Height)
  $sw = $img.Width * $scale; $sh = $img.Height * $scale
  $bmp = New-Object System.Drawing.Bitmap $w, $h
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'
  $g.DrawImage($img, [single](($w - $sw) / 2), [single](($h - $sh) / 2), [single]$sw, [single]$sh)
  $g.Dispose()
  $bmp.Save((Join-Path $dst $name), $jpeg, $params)
  $bmp.Dispose()
}

# ---------- The bingo poster, drawn onto intro-2's blank poster ----------
function Draw-Poster($img) {
  $g = [System.Drawing.Graphics]::FromImage($img)
  $g.SmoothingMode = 'AntiAlias'; $g.TextRenderingHint = 'AntiAliasGridFit'
  $center = New-Object System.Drawing.StringFormat; $center.Alignment = 'Center'; $center.LineAlignment = 'Center'

  # The blank poster sits at about x 133-870, y 182-1153 in the 1008 x 1504 original.
  $left = 165; $right = 838; $mid = ($left + $right) / 2; $width = $right - $left

  $red   = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(143, 32, 41))
  $green = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(31, 74, 58))
  $ink   = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(43, 33, 24))
  $gold  = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(217, 169, 56))
  $white = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 253, 245))

  function Text($s, $font, $brush, $y, $h) {
    $g.DrawString($s, $font, $brush, (New-Object System.Drawing.RectangleF $left, $y, $width, $h), $center)
  }
  function F($size, $style) { New-Object System.Drawing.Font 'Georgia', $size, ([System.Drawing.FontStyle]$style), ([System.Drawing.GraphicsUnit]::Pixel) }

  Text 'LITTLE WICKHAM VILLAGE HALL' (F 30 'Bold') $red 238 44
  Text 'Charity' (F 62 'Italic') $ink 292 76
  Text 'BINGO' (F 150 'Bold') $green 362 160
  Text 'NIGHT' (F 92 'Bold') $green 512 104

  $penThin = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(143, 32, 41)), 4
  $g.DrawLine($penThin, $left + 60, 628, $right - 60, 628)
  Text 'Saturday  ~  Eyes down 7:30 pm' (F 36 'Regular') $ink 638 50

  # Jackpot banner
  $bannerY = 702
  $g.FillRectangle($red, $left + 30, $bannerY, $width - 60, 92)
  $g.DrawRectangle((New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(217, 169, 56)), 5), $left + 38, $bannerY + 8, $width - 76, 76)
  Text ([string][char]0x00A3 + '2,000 JACKPOT') (F 58 'Bold') $gold $bannerY 92

  # The two bingo cards she plays on the night (FINALE.cards in js/story.js).
  $cards = @(
    @(@(12,25,52,60,75), @(3,22,49,58,78), @(13,27,0,59,81), @(11,20,44,57,84), @(5,24,54,55,88)),
    @(@(16,34,51,62,89), @(7,31,46,69,79), @(8,30,0,63,87), @(15,33,37,66,80), @(6,21,50,61,73))
  )
  $cw = 58; $ch = 35; $gapX = 32; $ty = 822
  $line = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(143, 32, 41)), 3
  $numFont = New-Object System.Drawing.Font 'Arial', 25, ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
  $freeFont = New-Object System.Drawing.Font 'Arial', 17, ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
  $headFont = New-Object System.Drawing.Font 'Georgia', 28, ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
  for ($k = 0; $k -lt 2; $k++) {
    $tx = $mid - $gapX / 2 - 5 * $cw + $k * (5 * $cw + $gapX)
    $g.FillRectangle($red, $tx, $ty, 5 * $cw, $ch)
    $g.FillRectangle($white, $tx, ($ty + $ch), 5 * $cw, 5 * $ch)
    for ($c = 0; $c -lt 5; $c++) {
      $x = $tx + $c * $cw
      $g.DrawString('BINGO'.Substring($c, 1), $headFont, $gold, (New-Object System.Drawing.RectangleF $x, ($ty + 1), $cw, $ch), $center)
      for ($r = 0; $r -lt 5; $r++) {
        $n = $cards[$k][$r][$c]
        $box = New-Object System.Drawing.RectangleF $x, ($ty + ($r + 1) * $ch + 2), $cw, $ch
        if ($n -eq 0) { $g.DrawString('FREE', $freeFont, $red, $box, $center) }
        else { $g.DrawString([string]$n, $numFont, $ink, $box, $center) }
      }
    }
    for ($c = 0; $c -le 5; $c++) { $g.DrawLine($line, $tx + $c * $cw, $ty, $tx + $c * $cw, $ty + 6 * $ch) }
    for ($r = 0; $r -le 6; $r++) { $g.DrawLine($line, $tx, $ty + $r * $ch, $tx + 5 * $cw, $ty + $r * $ch) }
  }

  Text 'Caller: Maude Thistlewood' (F 34 'Italic') $ink 1050 46
  Text 'In aid of the Village Hall Roof Fund' (F 28 'Regular') $red 1094 40
  $g.Dispose()
}

# ---------- The blunderbuss on the pub wall ----------
# Hung over the door and slot machine: the wall above the shelves is hidden on an
# iPad. Coordinates are for a 1600 x 900 picture.
function Draw-Blunderbuss($img) {
  $g = [System.Drawing.Graphics]::FromImage($img)
  $g.SmoothingMode = 'AntiAlias'; $g.TextRenderingHint = 'AntiAlias'
  $g.ScaleTransform($img.Width / 1600, $img.Height / 900)
  $rand = New-Object System.Random 1871
  function C($a, $r, $gr, $b) { [System.Drawing.Color]::FromArgb($a, $r, $gr, $b) }
  # A closed shape from "x,y" points: straight edges, or a smooth curve.
  function Shape([single[]]$xy, [bool]$smooth) {
    $pts = for ($i = 0; $i -lt $xy.Count; $i += 2) { New-Object System.Drawing.PointF $xy[$i], $xy[$i + 1] }
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    if ($smooth) { $path.AddClosedCurve([System.Drawing.PointF[]]$pts, 0.35) } else { $path.AddPolygon([System.Drawing.PointF[]]$pts) }
    , $path
  }
  # Fills a shape like a watercolour: light to dark, blotches, a soft outline.
  function Paint($path, $light, $dark, $ink) {
    $b = $path.GetBounds()
    $box = New-Object System.Drawing.RectangleF $b.X, ($b.Y - 1), $b.Width, ($b.Height + 2)
    $g.FillPath((New-Object System.Drawing.Drawing2D.LinearGradientBrush $box, $light, $dark, 90), $path)
    $g.SetClip($path)
    for ($i = 0; $i -lt 26; $i++) {
      $w = 8 + $rand.Next(38); $h = 4 + $rand.Next(12)
      $tint = if ($rand.Next(2)) { C 26 255 235 200 } else { C 30 30 15 8 }
      $g.FillEllipse((New-Object System.Drawing.SolidBrush $tint), [single]($b.X + $rand.NextDouble() * $b.Width - $w / 2), [single]($b.Y + $rand.NextDouble() * $b.Height - $h / 2), $w, $h)
    }
    $g.ResetClip()
    $g.DrawPath((New-Object System.Drawing.Pen $ink, 1.8), $path)
  }

  $ink = C 215 48 28 18
  $barrel = Shape @(842,198, 850,199, 884,211, 930,215, 1120,213, 1120,234, 930,233, 884,237, 850,249, 842,250) $false
  $stock = Shape @(935,232, 1040,231, 1118,214, 1150,215, 1185,226, 1225,229, 1300,222, 1318,226, 1320,276, 1306,279, 1240,262, 1190,254, 1160,250, 1120,248, 1040,244, 940,241) $true
  $lock = Shape @(1086,219, 1146,219, 1158,227, 1146,237, 1090,237) $true

  # Its shadow on the plaster
  foreach ($d in 9, 7, 5) {
    $g.TranslateTransform($d, $d + 2)
    foreach ($p in $barrel, $stock) { $g.FillPath((New-Object System.Drawing.SolidBrush (C 24 70 45 25)), $p) }
    $g.TranslateTransform(-$d, -$d - 2)
  }
  Paint $stock (C 250 150 88 48) (C 250 78 38 22) $ink
  Paint $barrel (C 250 214 178 104) (C 250 124 86 40) $ink
  $g.FillEllipse((New-Object System.Drawing.SolidBrush (C 235 52 34 22)), 837, 199, 11, 50)
  $g.DrawEllipse((New-Object System.Drawing.Pen (C 230 190 150 80), 2.5), 837, 199, 11, 50)
  $g.DrawLine((New-Object System.Drawing.Pen (C 120 255 240 200), 3), 900, 218, 1080, 218)

  # Brass bands, the lock with its hammer, the trigger and its guard
  $band = New-Object System.Drawing.Pen (C 235 176 134 62), 6
  foreach ($x in 962, 1036) { $g.DrawLine($band, $x, 213, $x, 243) }
  Paint $lock (C 245 170 170 164) (C 245 92 92 92) $ink
  $steel = New-Object System.Drawing.Pen (C 245 70 66 64), 6; $steel.StartCap = 'Round'; $steel.EndCap = 'Round'
  $g.DrawCurve($steel, [System.Drawing.PointF[]]@((New-Object System.Drawing.PointF 1132, 224), (New-Object System.Drawing.PointF 1138, 207), (New-Object System.Drawing.PointF 1124, 196)))
  $g.DrawLine($steel, 1100, 218, 1096, 204)
  $guard = New-Object System.Drawing.Pen (C 240 176 134 62), 4
  $g.DrawBezier($guard, 1128, 247, 1132, 276, 1172, 276, 1182, 253)
  $g.DrawLine((New-Object System.Drawing.Pen (C 245 70 66 64), 4), 1150, 249, 1146, 262)

  # Two iron hooks holding it up
  $hook = New-Object System.Drawing.Pen (C 245 40 34 32), 6; $hook.StartCap = 'Round'; $hook.EndCap = 'Round'
  foreach ($x in 915, 1226) {
    $y = if ($x -eq 915) { 238 } else { 262 }
    $g.DrawLine($hook, $x, ($y - 34), $x, $y); $g.DrawLine($hook, $x, $y, $x + 10, ($y - 2))
  }

  # The brass plaque
  $plate = Shape @(892,261, 1114,261, 1114,298, 892,298) $false
  $g.FillRectangle((New-Object System.Drawing.SolidBrush (C 60 70 45 25)), 896, 266, 222, 36)
  Paint $plate (C 252 236 204 128) (C 252 200 158 82) $ink
  $font = New-Object System.Drawing.Font 'Georgia', 19, ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
  $center = New-Object System.Drawing.StringFormat; $center.Alignment = 'Center'; $center.LineAlignment = 'Center'; $center.FormatFlags = 'NoWrap'
  $g.DrawString('Pavel Chekov, 1871', $font, (New-Object System.Drawing.SolidBrush (C 255 50 28 14)), (New-Object System.Drawing.RectangleF 892, 262, 222, 37), $center)
  $g.Dispose()
}

# A plain butler's outline, used until there is an images\jeeves.png.
function Save-StandIn($file) {
  $b = New-Object System.Drawing.Bitmap 600, 750
  $g = [System.Drawing.Graphics]::FromImage($b); $g.SmoothingMode = 'AntiAlias'
  $g.Clear([System.Drawing.Color]::FromArgb(246, 240, 226))
  $dark = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(74, 68, 66))
  $pale = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(250, 248, 240))
  $g.FillEllipse($dark, 205, 130, 190, 240)
  $g.FillRectangle($dark, 260, 340, 80, 90)
  $g.FillEllipse($dark, 70, 400, 460, 600)
  function Fill($brush, [int[]]$xy) {
    $pts = for ($i = 0; $i -lt $xy.Count; $i += 2) { New-Object System.Drawing.Point $xy[$i], $xy[$i + 1] }
    $g.FillPolygon($brush, [System.Drawing.Point[]]$pts)
  }
  Fill $pale @(245,408, 355,408, 300,640)
  Fill $dark @(300,440, 245,412, 245,468)
  Fill $dark @(300,440, 355,412, 355,468)
  $g.Dispose()
  Save-Fitted $b 600 750 $file
  $b.Dispose()
}

$jobs = @(
  @{ files = 'bg-title','bg-pub','bg-map','bg-pier','bg-hall','bg-bingo'; w = 1600; h = 900 },
  @{ files = 'pike','bev','colonel','dotty','vicar','nigel','jeeves'; w = 600; h = 750 },
  @{ files = 'intro-1','intro-2','intro-3','intro-4','intro-5'; w = 700; h = 1050 }
)
foreach ($job in $jobs) {
  foreach ($name in $job.files) {
    $path = Join-Path $src "$name.png"
    if ($name -eq 'jeeves' -and -not (Test-Path $path)) { Save-StandIn 'jeeves.jpg'; continue }
    if (-not (Test-Path $path)) { Write-Warning "Missing $name.png"; continue }
    $orig = [System.Drawing.Image]::FromFile($path)
    $img = New-Object System.Drawing.Bitmap $orig   # an editable copy
    $orig.Dispose()
    if ($name -eq 'intro-2') { Draw-Poster $img }
    if ($name -eq 'bg-pub') { Draw-Blunderbuss $img }
    # Dotty was painted further away: crop in so all the portraits match.
    # (left, top, width, height as fractions of the picture)
    $crop = @{ dotty = 0.33, 0.07, 0.66, 0.66 }[$name]
    if ($crop) {
      $area = New-Object System.Drawing.Rectangle ([int]($crop[0] * $img.Width)), ([int]($crop[1] * $img.Height)), ([int]($crop[2] * $img.Width)), ([int]($crop[3] * $img.Height))
      $close = $img.Clone($area, $img.PixelFormat); $img.Dispose(); $img = $close
    }
    Save-Fitted $img $job.w $job.h "$name.jpg"
    $img.Dispose()
  }
}
# The beach is a wide strip from the middle of intro-1. (Things to tap are placed
# to suit it: see BEACH in js/story.js.)
$path = Join-Path $src 'intro-1.png'
if (Test-Path $path) {
  $orig = [System.Drawing.Image]::FromFile($path)
  $img = New-Object System.Drawing.Bitmap $orig; $orig.Dispose()
  $area = New-Object System.Drawing.Rectangle 0, ([int](0.33 * $img.Height)), $img.Width, ([int]($img.Width * 9 / 16))
  $strip = $img.Clone($area, $img.PixelFormat); $img.Dispose()
  Save-Fitted $strip 1600 900 'bg-beach.jpg'
  $strip.Dispose()
}
Get-ChildItem $dst | ForEach-Object { '{0,-16} {1,5} KB' -f $_.Name, [math]::Round($_.Length / 1KB) }
