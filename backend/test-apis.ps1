Write-Host "`n╔═════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║   GOOGLE EARTH ENGINE API TEST SUITE          ║" -ForegroundColor Green
Write-Host "╚═════════════════════════════════════════════════╝`n" -ForegroundColor Green

$baseUrl = "http://localhost:5000"
$passed = 0
$failed = 0

# Test 1: Health Check
Write-Host "TEST 1: Health Check" -ForegroundColor Cyan
try {
    $health = Invoke-RestMethod -Uri "$baseUrl/api/health" -TimeoutSec 5
    Write-Host "✅ PASSED - $($health.message)`n" -ForegroundColor Green
    $passed++
} catch {
    Write-Host "❌ FAILED - $($_.Exception.Message)`n" -ForegroundColor Red
    $failed++
}

# Test 2: NDVI Calculation
Write-Host "TEST 2: NDVI Calculation - Beirut Lebanon" -ForegroundColor Cyan
$ndviData = @{
    geometry = @{
        type = "Polygon"
        coordinates = @(,@(
            @(33.8869, 35.5131),
            @(33.8969, 35.5131),
            @(33.8969, 35.5231),
            @(33.8869, 35.5231),
            @(33.8869, 35.5131)
        ))
    }
    startDate = "2024-01-01"
    endDate = "2024-12-31"
} | ConvertTo-Json -Depth 10

try {
    $ndvi = Invoke-RestMethod -Uri "$baseUrl/api/vegetation/ndvi" -Method POST -Body $ndviData -ContentType "application/json" -TimeoutSec 30
    Write-Host "✅ PASSED" -ForegroundColor Green
    Write-Host "   NDVI Mean: $($ndvi.ndvi.mean)" -ForegroundColor Yellow
    Write-Host "   NDVI Range: $($ndvi.ndvi.min) to $($ndvi.ndvi.max)" -ForegroundColor Yellow
    Write-Host "   Date Range: $($ndvi.dateRange.start) to $($ndvi.dateRange.end)`n" -ForegroundColor Yellow
    $passed++
} catch {
    Write-Host "❌ FAILED - $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails) { Write-Host "   $($_.ErrorDetails.Message)" -ForegroundColor Red }
    Write-Host ""
    $failed++
}

# Test 3: NDWI Calculation
Write-Host "TEST 3: NDWI Calculation - Agricultural Area" -ForegroundColor Cyan
$ndwiData = @{
    geometry = @{
        type = "Polygon"
        coordinates = @(,@(
            @(35.0, 33.0),
            @(35.1, 33.0),
            @(35.1, 33.1),
            @(35.0, 33.1),
            @(35.0, 33.0)
        ))
    }
    startDate = "2024-06-01"
    endDate = "2024-08-31"
} | ConvertTo-Json -Depth 10

try {
    $ndwi = Invoke-RestMethod -Uri "$baseUrl/api/vegetation/ndwi" -Method POST -Body $ndwiData -ContentType "application/json" -TimeoutSec 30
    Write-Host "✅ PASSED" -ForegroundColor Green
    Write-Host "   NDWI Mean: $($ndwi.ndwi.mean)" -ForegroundColor Yellow
    Write-Host "   NDWI Range: $($ndwi.ndwi.min) to $($ndwi.ndwi.max)`n" -ForegroundColor Yellow
    $passed++
} catch {
    Write-Host "❌ FAILED - $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails) { Write-Host "   $($_.ErrorDetails.Message)" -ForegroundColor Red }
    Write-Host ""
    $failed++
}

# Test 4: LST Calculation
Write-Host "TEST 4: LST Calculation - San Francisco" -ForegroundColor Cyan
$lstData = @{
    geometry = @{
        type = "Polygon"
        coordinates = @(,@(
            @(-122.4, 37.8),
            @(-122.3, 37.8),
            @(-122.3, 37.9),
            @(-122.4, 37.9),
            @(-122.4, 37.8)
        ))
    }
    startDate = "2024-07-01"
    endDate = "2024-07-31"
} | ConvertTo-Json -Depth 10

try {
    $lst = Invoke-RestMethod -Uri "$baseUrl/api/vegetation/lst" -Method POST -Body $lstData -ContentType "application/json" -TimeoutSec 30
    Write-Host "✅ PASSED" -ForegroundColor Green
    Write-Host "   LST Mean: $($lst.lst.mean)°C" -ForegroundColor Yellow
    Write-Host "   LST Range: $($lst.lst.min)°C to $($lst.lst.max)°C`n" -ForegroundColor Yellow
    $passed++
} catch {
    Write-Host "❌ FAILED - $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails) { Write-Host "   $($_.ErrorDetails.Message)" -ForegroundColor Red }
    Write-Host ""
    $failed++
}

# Test 5: NDVI Map Generation
Write-Host "TEST 5: NDVI Map Tile Generation - Paris" -ForegroundColor Cyan
$mapData = @{
    geometry = @{
        type = "Polygon"
        coordinates = @(,@(
            @(2.3, 48.8),
            @(2.4, 48.8),
            @(2.4, 48.9),
            @(2.3, 48.9),
            @(2.3, 48.8)
        ))
    }
    startDate = "2024-01-01"
    endDate = "2024-12-31"
} | ConvertTo-Json -Depth 10

try {
    $map = Invoke-RestMethod -Uri "$baseUrl/api/vegetation/ndvi-map" -Method POST -Body $mapData -ContentType "application/json" -TimeoutSec 30
    Write-Host "✅ PASSED" -ForegroundColor Green
    Write-Host "   Map ID: $($map.mapId)" -ForegroundColor Yellow
    Write-Host "   Tile URL: $($map.tileUrl.Substring(0, [Math]::Min(80, $map.tileUrl.Length)))..." -ForegroundColor Yellow
    Write-Host "   Visualization: GREEN-RED Low-High vegetation`n" -ForegroundColor Yellow
    $passed++
} catch {
    Write-Host "❌ FAILED - $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails) { Write-Host "   $($_.ErrorDetails.Message)" -ForegroundColor Red }
    Write-Host ""
    $failed++
}

# Summary
Write-Host "`n╔═════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║              TEST SUMMARY                      ║" -ForegroundColor Cyan
Write-Host "╚═════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host "   Total Tests: $($passed + $failed)" -ForegroundColor White
Write-Host "   ✅ Passed: $passed" -ForegroundColor Green
Write-Host "   ❌ Failed: $failed" -ForegroundColor Red

if ($failed -eq 0) {
    Write-Host "`n   🎉 ALL TESTS PASSED!" -ForegroundColor Green
    Write-Host "   Your Google Earth Engine integration is fully operational!`n" -ForegroundColor Green
} else {
    Write-Host "`n   ⚠️  Some tests failed. Check the errors above.`n" -ForegroundColor Yellow
}

Write-Host "════════════════════════════════════════════════════" -ForegroundColor Cyan
