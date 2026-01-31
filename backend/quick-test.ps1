Write-Host "Starting API Tests..." -ForegroundColor Green
$baseUrl = "http://localhost:5000"

# Test 1
Write-Host "`nTest 1: Health Check"
$health = Invoke-RestMethod -Uri "$baseUrl/api/health"
Write-Host "Result: $($health.message)" -ForegroundColor Green

# Test 2
Write-Host "`nTest 2: NDVI Calculation"
$json2 = '{"geometry":{"type":"Polygon","coordinates":[[[33.8869,35.5131],[33.8969,35.5131],[33.8969,35.5231],[33.8869,35.5231],[33.8869,35.5131]]]},"startDate":"2024-01-01","endDate":"2024-12-31"}'
try {
    $ndvi = Invoke-RestMethod -Uri "$baseUrl/api/vegetation/ndvi" -Method POST -Body $json2 -ContentType "application/json"
    Write-Host "NDVI Mean: $($ndvi.ndvi.mean)" -ForegroundColor Green
    Write-Host "NDVI Range: $($ndvi.ndvi.min) to $($ndvi.ndvi.max)" -ForegroundColor Yellow
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3
Write-Host "`nTest 3: NDWI Calculation"
$json3 = '{"geometry":{"type":"Polygon","coordinates":[[[35.0,33.0],[35.1,33.0],[35.1,33.1],[35.0,33.1],[35.0,33.0]]]},"startDate":"2024-06-01","endDate":"2024-08-31"}'
try {
    $ndwi = Invoke-RestMethod -Uri "$baseUrl/api/vegetation/ndwi" -Method POST -Body $json3 -ContentType "application/json"
    Write-Host "NDWI Mean: $($ndwi.ndwi.mean)" -ForegroundColor Green
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4
Write-Host "`nTest 4: LST Calculation"
$json4 = '{"geometry":{"type":"Polygon","coordinates":[[[-122.4,37.8],[-122.3,37.8],[-122.3,37.9],[-122.4,37.9],[-122.4,37.8]]]},"startDate":"2024-07-01","endDate":"2024-07-31"}'
try {
    $lst = Invoke-RestMethod -Uri "$baseUrl/api/vegetation/lst" -Method POST -Body $json4 -ContentType "application/json"
    Write-Host "LST Mean: $($lst.lst.mean) degrees C" -ForegroundColor Green
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5
Write-Host "`nTest 5: NDVI Map Generation"
$json5 = '{"geometry":{"type":"Polygon","coordinates":[[[2.3,48.8],[2.4,48.8],[2.4,48.9],[2.3,48.9],[2.3,48.8]]]},"startDate":"2024-01-01","endDate":"2024-12-31"}'
try {
    $map = Invoke-RestMethod -Uri "$baseUrl/api/vegetation/ndvi-map" -Method POST -Body $json5 -ContentType "application/json"
    Write-Host "Map ID: $($map.mapId)" -ForegroundColor Green
    Write-Host "Tile URL generated successfully" -ForegroundColor Yellow
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`nAll tests completed!" -ForegroundColor Cyan
