param(
  [Parameter(Mandatory = $true)][string]$Paper2018Docx,
  [Parameter(Mandatory = $true)][string]$Paper2019Docx
)

Add-Type -AssemblyName System.IO.Compression.FileSystem

function Get-ElementText([System.Xml.XmlNode]$Node, [System.Xml.XmlNamespaceManager]$Namespaces) {
  return (($Node.SelectNodes('.//w:t', $Namespaces) | ForEach-Object { $_.InnerText }) -join '').Trim()
}

function Read-AnswerKey([string]$DocxPath, [string]$ExpectedPaperYear) {
  if (-not (Test-Path -LiteralPath $DocxPath -PathType Leaf)) { throw "File not found: $DocxPath" }
  $archive = [System.IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath $DocxPath).Path)
  try {
    $entry = $archive.GetEntry('word/document.xml')
    if (-not $entry) { throw "No document.xml in $DocxPath" }
    $streamReader = [System.IO.StreamReader]::new($entry.Open())
    try { [xml]$document = $streamReader.ReadToEnd() } finally { $streamReader.Dispose() }
    $namespaces = [System.Xml.XmlNamespaceManager]::new($document.NameTable)
    $namespaces.AddNamespace('w', 'http://schemas.openxmlformats.org/wordprocessingml/2006/main')
    $openingText = (($document.SelectNodes('/w:document/w:body/w:p', $namespaces) | Select-Object -First 8 | ForEach-Object { Get-ElementText $_ $namespaces }) -join ' ')
    if ($openingText -notmatch [regex]::Escape($ExpectedPaperYear)) { throw "Document does not identify itself as the $ExpectedPaperYear paper: $DocxPath" }

    $answerTables = @()
    foreach ($table in $document.SelectNodes('/w:document/w:body/w:tbl', $namespaces)) {
      $rows = $table.SelectNodes('./w:tr', $namespaces)
      if ($rows.Count -lt 161) { continue }
      $header = @($rows[0].SelectNodes('./w:tc', $namespaces) | ForEach-Object { Get-ElementText $_ $namespaces })
      if (($header -contains 'Question No.') -and ($header -contains 'Correct Option') -and ($header -contains 'Confidence')) {
        $answerTables += ,@($rows)
      }
    }
    if ($answerTables.Count -ne 1) { throw "Expected one 160-question consolidated answer table in $DocxPath, found $($answerTables.Count)." }

    $answers = [ordered]@{}
    $confidence = [ordered]@{}
    $rows = $answerTables[0]
    $optionNumbers = @{ A = 1; B = 2; C = 3; D = 4 }
    if ($rows.Count -ne 161) { throw "Expected 160 answer rows in $DocxPath, found $($rows.Count - 1)." }
    for ($question = 1; $question -le 160; $question++) {
      $cells = @($rows[$question].SelectNodes('./w:tc', $namespaces) | ForEach-Object { Get-ElementText $_ $namespaces })
      if ($cells.Count -lt 4 -or $cells[0] -ne [string]$question) { throw "Question numbering mismatch at $question in $DocxPath." }
      $optionMatch = [regex]::Match($cells[1], '^(A|B|C|D)(?:\s*\(([1-4])\))?$')
      if (-not $optionMatch.Success) { throw "Invalid answer option at question $question in $DocxPath." }
      $answer = $optionNumbers[$optionMatch.Groups[1].Value]
      if ($optionMatch.Groups[2].Success -and [int]$optionMatch.Groups[2].Value -ne $answer) { throw "Letter and numbered option disagree at question $question in $DocxPath." }
      if ($cells[3] -notin @('High', 'Medium', 'Low')) { throw "Missing confidence level at question $question in $DocxPath." }
      $answers[[string]$question] = $answer
      $confidence[[string]$question] = $cells[3]
    }
    return [pscustomobject]@{ Answers = $answers; Confidence = $confidence }
  } finally {
    $archive.Dispose()
  }
}

$outputDirectory = Join-Path (Get-Location) 'private'
New-Item -ItemType Directory -Path $outputDirectory -Force | Out-Null

foreach ($paper in @(
  @{ Year = '2018'; Path = $Paper2018Docx; Id = 'sa-english-2018' },
  @{ Year = '2019'; Path = $Paper2019Docx; Id = 'sa-english-2019' }
)) {
  $key = Read-AnswerKey -DocxPath $paper.Path -ExpectedPaperYear $paper.Year
  $counts = @{
    High = @($key.Confidence.Values | Where-Object { $_ -eq 'High' }).Count
    Medium = @($key.Confidence.Values | Where-Object { $_ -eq 'Medium' }).Count
    Low = @($key.Confidence.Values | Where-Object { $_ -eq 'Low' }).Count
  }
  $result = [ordered]@{
    sourceLabel = "Supplied $($paper.Year) solved key - nonofficial"
    isProvisional = $true
    notice = 'The supplied DOCX describes this as independently solved and not an official answer key. Scores are provisional.'
    answers = $key.Answers
    confidence = $key.Confidence
  }
  $target = Join-Path $outputDirectory "$($paper.Id).json"
  $json = $result | ConvertTo-Json -Depth 5 -Compress
  [System.IO.File]::WriteAllText($target, $json + [Environment]::NewLine, [System.Text.UTF8Encoding]::new($false))
  Write-Output "$($paper.Year): imported 160 answers; High $($counts.High), Medium $($counts.Medium), Low $($counts.Low)."
}
