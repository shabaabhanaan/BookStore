# Rename all .js files to .jsx in pages and components directories
# This script preserves the file content and only changes the extension

Write-Host "Converting .js files to .jsx in frontend..." -ForegroundColor Cyan

# Get all .js files in pages directory
$pagesFiles = Get-ChildItem -Path ".\src\pages" -Filter "*.js" -Recurse -File
Write-Host "`nFound $($pagesFiles.Count) files in pages directory" -ForegroundColor Yellow

foreach ($file in $pagesFiles) {
    $newName = $file.FullName -replace '\.js$', '.jsx'
    Move-Item -Path $file.FullName -Destination $newName -Force
    Write-Host "  Renamed: $($file.Name) -> $([System.IO.Path]::GetFileName($newName))" -ForegroundColor Green
}

# Get all .js files in components directory
$componentFiles = Get-ChildItem -Path ".\src\components" -Filter "*.js" -Recurse -File
Write-Host "`nFound $($componentFiles.Count) files in components directory" -ForegroundColor Yellow

foreach ($file in $componentFiles) {
    $newName = $file.FullName -replace '\.js$', '.jsx'
    Move-Item -Path $file.FullName -Destination $newName -Force
    Write-Host "  Renamed: $($file.Name) -> $([System.IO.Path]::GetFileName($newName))" -ForegroundColor Green
}

Write-Host "`nConversion complete!" -ForegroundColor Green
Write-Host "Total files converted: $($pagesFiles.Count + $componentFiles.Count)" -ForegroundColor Cyan
