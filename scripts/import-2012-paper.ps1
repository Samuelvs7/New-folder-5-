param(
  [Parameter(Mandatory = $true)][string]$AnswerKeyDocx,
  [int]$SourcePdfPages = 24
)

Add-Type -AssemblyName System.IO.Compression.FileSystem
$namespaceUri = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'

function Get-ElementText([System.Xml.XmlNode]$Node, [System.Xml.XmlNamespaceManager]$Namespaces) {
  return (($Node.SelectNodes('.//w:t', $Namespaces) | ForEach-Object { $_.InnerText }) -join '').Trim()
}

function Get-ParagraphText([System.Xml.XmlNode]$Paragraph, [System.Xml.XmlNamespaceManager]$Namespaces) {
  $parts = [System.Collections.Generic.List[string]]::new()
  foreach ($run in $Paragraph.SelectNodes('.//w:r', $Namespaces)) {
    $runText = [System.Text.StringBuilder]::new()
    foreach ($child in $run.ChildNodes) {
      if ($child.LocalName -eq 't') { [void]$runText.Append($child.InnerText) }
      elseif ($child.LocalName -eq 'tab') { [void]$runText.Append(' ') }
      elseif ($child.LocalName -eq 'br') { [void]$runText.Append("`n") }
    }
    if ($runText.Length -eq 0) { continue }
    $text = $runText.ToString()
    $underline = $run.SelectSingleNode('./w:rPr/w:u', $Namespaces)
    if ($underline -and $underline.GetAttribute('val', $namespaceUri) -ne 'none') {
      $text = "<u>$text</u>"
    }
    [void]$parts.Add($text)
  }
  return ($parts -join '')
}

$archive = [System.IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath $AnswerKeyDocx).Path)
try {
  $documentEntry = $archive.GetEntry('word/document.xml')
  if (-not $documentEntry) { throw 'The answer-key DOCX has no word/document.xml.' }
  $reader = [System.IO.StreamReader]::new($documentEntry.Open())
  try { [xml]$document = $reader.ReadToEnd() } finally { $reader.Dispose() }
  $namespaces = [System.Xml.XmlNamespaceManager]::new($document.NameTable)
  $namespaces.AddNamespace('w', $namespaceUri)
  $openingText = (($document.SelectNodes('/w:document/w:body/w:p', $namespaces) | Select-Object -First 5 | ForEach-Object { Get-ParagraphText $_ $namespaces }) -join ' ')
  if ($openingText -notmatch '2012' -or $openingText -notmatch 'not the official') { throw 'The source key does not identify itself as the nonofficial 2012 key.' }

  $answerTables = @()
  foreach ($table in $document.SelectNodes('/w:document/w:body/w:tbl', $namespaces)) {
    $rows = $table.SelectNodes('./w:tr', $namespaces)
    if ($rows.Count -lt 161) { continue }
    $headers = @($rows[0].SelectNodes('./w:tc', $namespaces) | ForEach-Object { Get-ElementText $_ $namespaces })
    if (($headers -contains 'Question No.') -and ($headers -contains 'Correct Option') -and ($headers -contains 'Confidence')) {
      $answerTables += ,@($rows)
    }
  }
  if ($answerTables.Count -ne 1 -or $answerTables[0].Count -ne 161) { throw 'The DOCX must contain one consolidated table with 160 answers.' }

  $answers = [ordered]@{}
  $confidence = [ordered]@{}
  $optionNumbers = @{ A = 1; B = 2; C = 3; D = 4 }
  for ($question = 1; $question -le 160; $question++) {
    $cells = @($answerTables[0][$question].SelectNodes('./w:tc', $namespaces) | ForEach-Object { Get-ElementText $_ $namespaces })
    if ($cells.Count -lt 4 -or $cells[0] -ne [string]$question) { throw "Answer-key numbering mismatch at question $question." }
    $option = [regex]::Match($cells[1], '^(A|B|C|D)(?:\s*\(([1-4])\))?$')
    if (-not $option.Success) { throw "Invalid answer option at question $question." }
    $number = $optionNumbers[$option.Groups[1].Value]
    if ($option.Groups[2].Success -and [int]$option.Groups[2].Value -ne $number) { throw "Answer letter and number disagree at question $question." }
    if ($cells[3] -notin @('High', 'Medium', 'Low')) { throw "Missing confidence at question $question." }
    $answers[[string]$question] = $number
    $confidence[[string]$question] = $cells[3]
  }

  $questionRows = [System.Collections.Generic.List[object]]::new()
  $passages = [ordered]@{}
  $current = $null
  $pendingPassageId = $null
  $pendingPassageTitle = $null
  $pendingPassageText = [System.Collections.Generic.List[string]]::new()

  function Complete-Question {
    if (-not $script:current) { return }
    if ($script:current.Options.Count -ne 4) { throw "Question $($script:current.Id) has $($script:current.Options.Count) options in the DOCX." }
    $prompt = ($script:current.Prompt -join "`n").Trim()
    if (-not $prompt) { throw "Question $($script:current.Id) has no prompt." }
    $id = $script:current.Id
    if ($id -eq 56) { $prompt = $prompt.Replace('Sarah gave me a lift home after the party.', 'Sarah gave <u>me</u> a lift <u>home</u> <u>after</u> the party.') }
    if ($id -eq 57) { $prompt = $prompt.Replace('I met the officer concerned to get some advice.', 'I met the officer <u>concerned</u> <u>to</u> get <u>some</u> advice.') }
    if ($id -eq 58) { $prompt = $prompt.Replace('The minister may issue a press release on the results of this test.', 'The minister <u>may</u> issue a <u>press</u> release on the results <u>of</u> this test.') }
    if ($id -le 20) { $section = 'gk' }
    elseif ($id -le 30) { $section = 'perspectives' }
    elseif ($id -le 40) { $section = 'psychology' }
    elseif ($id -le 120) { $section = 'content' }
    else { $section = 'methodology' }
    $row = [ordered]@{
      id = $id
      sectionId = $section
      text = $prompt
      options = @($script:current.Options.ToArray())
      officialAnswer = $null
      explanation = $null
      marks = 1
    }
    if ($script:current.PassageId) { $row.passageId = $script:current.PassageId }
    [void]$script:questionRows.Add($row)
    $script:current = $null
  }

  foreach ($paragraph in $document.SelectNodes('/w:document/w:body/w:p', $namespaces)) {
    $text = (Get-ParagraphText $paragraph $namespaces).Trim()
    if (-not $text) { continue }
    if ($text -match '^83\s*[-–]\s*86\.') {
      Complete-Question
      $pendingPassageId = 'sa-en-2012-reading-83-86'
      $pendingPassageTitle = 'Reading passage for questions 83–86'
      $pendingPassageText = [System.Collections.Generic.List[string]]::new()
      continue
    }
    if ($text -match '^87\s*[-–]\s*90\.') {
      Complete-Question
      $pendingPassageId = 'sa-en-2012-reading-87-90'
      $pendingPassageTitle = 'Poem for questions 87–90'
      $pendingPassageText = [System.Collections.Generic.List[string]]::new()
      continue
    }
    if ($text -match '^Part 2:') { Complete-Question; break }
    if ($text -match '^(\d{1,3})\.\s*(.*)$') {
      Complete-Question
      $id = [int]$Matches[1]
      $passageId = $null
      if ($pendingPassageId) {
        $passageText = ($pendingPassageText -join "`n").Trim()
        if (-not $passageText) { throw "Reading passage $pendingPassageId is empty." }
        if ($pendingPassageId -eq 'sa-en-2012-reading-83-86') { $numbers = @(83,84,85,86) } else { $numbers = @(87,88,89,90) }
        $passages[$pendingPassageId] = [ordered]@{ id = $pendingPassageId; title = $pendingPassageTitle; text = $passageText; questionNumbers = $numbers }
        if ($id -in $numbers) { $passageId = $pendingPassageId }
        $pendingPassageId = $null
        $pendingPassageTitle = $null
        $pendingPassageText = [System.Collections.Generic.List[string]]::new()
      }
      $current = [ordered]@{ Id = $id; Prompt = [System.Collections.Generic.List[string]]::new(); Options = [System.Collections.Generic.List[string]]::new(); PassageId = $passageId }
      if ($Matches[2]) { [void]$current.Prompt.Add($Matches[2].Trim()) }
      continue
    }
    if (-not $current) {
      if ($pendingPassageId) { [void]$pendingPassageText.Add($text) }
      continue
    }
    if ($text -match '^([A-D])\.\s*(.*)$') {
      $letter = $Matches[1]
      $expected = [string][char]([int][char]'A' + $current.Options.Count)
      if ($letter -ne $expected) { throw "Question $($current.Id) expected option $expected but found $letter." }
      [void]$current.Options.Add($Matches[2].Trim())
    } elseif ($current.Options.Count -gt 0) {
      $last = $current.Options.Count - 1
      $current.Options[$last] = $current.Options[$last] + "`n" + $text
    } else {
      [void]$current.Prompt.Add($text)
    }
  }
  Complete-Question

  if ($questionRows.Count -ne 160) { throw "Expected 160 paper questions, extracted $($questionRows.Count)." }
  for ($i = 0; $i -lt 160; $i++) {
    if ($questionRows[$i].id -ne ($i + 1)) { throw "Question sequence breaks at $($i + 1)." }
    if ($questionRows[$i].options.Count -ne 4) { throw "Question $($i + 1) does not have four options." }
  }
  if ($passages.Count -ne 2) { throw "Expected two reading passages, extracted $($passages.Count)." }

  $questionJson = ConvertTo-Json -InputObject @($questionRows.ToArray()) -Depth 8 -Compress
  $passageJson = ConvertTo-Json -InputObject $passages -Depth 8 -Compress
  $typescript = @"
import type { Question, ReadingPassage } from '../types/exam';

const importedQuestions = $questionJson as Array<Omit<Question, 'options'> & { options: string[] }>;

export const QUESTIONS_2012: Question[] = importedQuestions.map((question) => ({
  ...question,
  options: question.options as Question['options'],
}));

export const READING_PASSAGES_2012: Record<string, ReadingPassage> = $passageJson;
"@
  $sourcePath = Join-Path (Get-Location) 'src/data/saEnglish2012.ts'
  [System.IO.File]::WriteAllText($sourcePath, $typescript, [System.Text.UTF8Encoding]::new($false))

  $confidenceCounts = @{
    High = @($confidence.Values | Where-Object { $_ -eq 'High' }).Count
    Medium = @($confidence.Values | Where-Object { $_ -eq 'Medium' }).Count
    Low = @($confidence.Values | Where-Object { $_ -eq 'Low' }).Count
  }
  $privateKey = [ordered]@{
    sourceLabel = 'Supplied 2012 solved key - nonofficial'
    isProvisional = $true
    notice = 'The supplied DOCX identifies this as an independently prepared, nonofficial key. Its notes say the handwritten ticks in the scan were not used.'
    answers = $answers
    confidence = $confidence
  }
  $privateDirectory = Join-Path (Get-Location) 'private'
  New-Item -ItemType Directory -Path $privateDirectory -Force | Out-Null
  $privatePath = Join-Path $privateDirectory 'sa-english-2012.json'
  $privateJson = ConvertTo-Json -InputObject $privateKey -Depth 8 -Compress
  [System.IO.File]::WriteAllText($privatePath, $privateJson + [Environment]::NewLine, [System.Text.UTF8Encoding]::new($false))

  Write-Output "Extracted 160 questions and two reading passages from the supplied DOCX transcription."
  Write-Output "Private 2012 key: 160 answers; High $($confidenceCounts.High), Medium $($confidenceCounts.Medium), Low $($confidenceCounts.Low)."
  Write-Output "Paper PDF pages: $SourcePdfPages. Each question is scored at 1 mark."
} finally {
  $archive.Dispose()
}
