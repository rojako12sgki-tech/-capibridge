$ErrorActionPreference = "Stop"

$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$backup = ".\backups\auto-type-fix-$stamp"
New-Item -ItemType Directory -Path $backup -Force | Out-Null

function Backup-File($file) {
  if (Test-Path $file) {
    $dest = Join-Path $backup $file
    New-Item -ItemType Directory -Path (Split-Path $dest -Parent) -Force | Out-Null
    Copy-Item $file $dest -Force
  }
}

function Save-File($file, $text) {
  Set-Content -Path $file -Value $text -Encoding UTF8
  Write-Host "Updated: $file" -ForegroundColor Green
}

$bodyTypes = @{
  "src/app/api/contact/route.ts" = @("type ContactBody = { name: string; email: string; company?: string; message: string };", "ContactBody")
  "src/app/api/contracts/route.ts" = @("type ContractBody = { projectId: string; name: string; url: string; specType: string };", "ContractBody")
  "src/app/api/credits/add/route.ts" = @("type AddCreditsBody = { userId: string; amount: number; creditType: string; reason: string };", "AddCreditsBody")
  "src/app/api/detect-changes/route.ts" = @("type OpenApiSpec = { paths?: Record<string, unknown>; [key: string]: unknown };`r`ntype DetectChangesBody = { contractId: string; oldSpec: OpenApiSpec; newSpec: OpenApiSpec };", "DetectChangesBody")
  "src/app/api/integrations/connect/route.ts" = @("type ConnectIntegrationBody = { integrationId: string; credentials: Record<string, unknown> };", "ConnectIntegrationBody")
  "src/app/api/integrations/disconnect/route.ts" = @("type DisconnectIntegrationBody = { integrationId: string };", "DisconnectIntegrationBody")
  "src/app/api/referrals/link/route.ts" = @("type LinkReferralBody = { userId: string };", "LinkReferralBody")
  "src/app/api/replay/bulk/route.ts" = @("type BulkReplayBody = { eventIds: string[]; alternativeDestination?: string };", "BulkReplayBody")
  "src/app/api/replay/delete/route.ts" = @("type DeleteReplayBody = { eventId: string };", "DeleteReplayBody")
  "src/app/api/replay/export/route.ts" = @("type ExportReplayBody = { eventId: string };", "ExportReplayBody")
  "src/app/api/replay/replay/route.ts" = @("type ReplayBody = { eventId: string; alternativeDestination?: string };", "ReplayBody")
  "src/app/api/templates/activate/route.ts" = @("type ActivateTemplateBody = { templateId: string; config?: Record<string, unknown> };", "ActivateTemplateBody")
  "src/app/api/billing/cancel/route.ts" = @("type CancelSubscriptionBody = { subscriptionId: string; reason?: string };", "CancelSubscriptionBody")
  "src/app/api/billing/payment-methods/route.ts" = @("type PaymentMethodBody = { paymentMethodId: string };", "PaymentMethodBody")
  "src/app/api/billing/update/route.ts" = @("type UpdateSubscriptionBody = { planId: string; cancelAtPeriodEnd?: boolean };", "UpdateSubscriptionBody")
}

foreach ($file in $bodyTypes.Keys) {
  if (!(Test-Path $file)) { continue }

  $decl = $bodyTypes[$file][0]
  $typeName = $bodyTypes[$file][1]
  $text = Get-Content $file -Raw

  if (!$text.Contains($decl)) {
    Backup-File $file
    $text = "$decl`r`n`r`n$text"
  }

  $old = "const body = await request.json();"
  $new = "const body = await request.json() as $typeName;"

  if ($text.Contains($old)) {
    $text = $text.Replace($old, $new)
  }

  Save-File $file $text
}

$file = "src/app/api/webhooks/route.ts"

if (Test-Path $file) {
  $text = Get-Content $file -Raw

  if (!$text.Contains("type CreateWebhookBody")) {
    Backup-File $file

    $types = @"
type CreateWebhookBody = {
  url: string;
  events: string[];
};

type DeleteWebhookBody = {
  id: string;
};

"@

    $text = $types + $text
  }

  $text = $text -replace `
    'const body = await request\.json\(\);\s*const \{ url, events \} = body;', `
    'const body = await request.json() as CreateWebhookBody;`r`n    const { url, events } = body;'

  $text = $text -replace `
    'const body = await request\.json\(\);\s*const \{ id \} = body;', `
    'const body = await request.json() as DeleteWebhookBody;`r`n    const { id } = body;'

  Save-File $file $text
}

$file = "tests/api.test.ts"

if (Test-Path $file) {
  $text = Get-Content $file -Raw

  if (!$text.Contains("type ApiJson")) {
    Backup-File $file
    $text = "type ApiJson = Record<string, unknown>;`r`n`r`n$text"
  }

  $text = $text.Replace(
    "const data = await response.json();",
    "const data = await response.json() as ApiJson;"
  )

  Save-File $file $text
}

$file = "src/lib/integrations/slack/client.ts"

if (Test-Path $file) {
  $text = Get-Content $file -Raw
  $old = "const result = await response.json();"

  if ($text.Contains($old)) {
    Backup-File $file

    $new = @'
const result = await response.json() as SlackMessageResponse & {
      error?: string;
    };
'@

    $text = $text.Replace($old, $new)
    Save-File $file $text
  }
}

$file = "src/lib/integrations/telegram/client.ts"

if (Test-Path $file) {
  $text = Get-Content $file -Raw
  $old = "const result = await response.json();"

  if ($text.Contains($old)) {
    Backup-File $file

    $new = @'
const result = await response.json() as
      | TelegramMessageResponse
      | { ok: false; description?: string };
'@

    $text = $text.Replace($old, $new)
    $text = $text.Replace("return result;", "return result as T;")

    Save-File $file $text
  }
}

$out = ".\typecheck-after-auto-fix.txt"
npm run typecheck *> $out

$count = @(Select-String -Path $out -Pattern "error TS").Count

Write-Host ""
Write-Host "Typecheck complete." -ForegroundColor Cyan
Write-Host "Remaining errors: $count" -ForegroundColor Yellow
Write-Host "Backup: $backup" -ForegroundColor Cyan
Write-Host "Report: $out" -ForegroundColor Cyan
