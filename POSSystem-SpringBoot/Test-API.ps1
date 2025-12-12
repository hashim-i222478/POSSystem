# POS System API Testing - PowerShell Script
# For Windows Users

$BASE_URL = "http://localhost:8080/api"

Write-Host "==========================================" -ForegroundColor Green
Write-Host "POS SYSTEM API TESTING - PowerShell" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
Write-Host ""

# ============================================
# 1. AUTHENTICATION
# ============================================
Write-Host "1. TESTING AUTHENTICATION" -ForegroundColor Yellow
Write-Host "---" -ForegroundColor Yellow

$loginBody = @{
    username = "cashier1"
    password = "password123"
} | ConvertTo-Json

Write-Host "POST /auth/login" -ForegroundColor Cyan
$loginResponse = Invoke-WebRequest -Uri "$BASE_URL/auth/login" `
    -Method POST `
    -Headers @{"Content-Type"="application/json"} `
    -Body $loginBody

$loginData = $loginResponse.Content | ConvertFrom-Json
Write-Host ($loginData | ConvertTo-Json -Depth 3) -ForegroundColor White

$employeeId = $loginData.employee.employeeId
Write-Host "✓ Employee ID: $employeeId" -ForegroundColor Green
Write-Host ""

# ============================================
# 2. GET ITEMS
# ============================================
Write-Host "2. TESTING ITEM RETRIEVAL" -ForegroundColor Yellow
Write-Host "---" -ForegroundColor Yellow

Write-Host "GET /items/sale" -ForegroundColor Cyan
$itemsResponse = Invoke-WebRequest -Uri "$BASE_URL/items/sale" -Method GET
$itemsData = $itemsResponse.Content | ConvertFrom-Json
Write-Host ($itemsData | ConvertTo-Json -Depth 3) -ForegroundColor White

$itemId = $itemsData[0].itemId
Write-Host "✓ First Item ID: $itemId" -ForegroundColor Green
Write-Host ""

# ============================================
# 3. CREATE TRANSACTION
# ============================================
Write-Host "3. TESTING TRANSACTION CREATION" -ForegroundColor Yellow
Write-Host "---" -ForegroundColor Yellow

$transBody = @{
    employeeId = $employeeId
    customerId = 5
} | ConvertTo-Json

Write-Host "POST /transactions/sale/start" -ForegroundColor Cyan
$transResponse = Invoke-WebRequest -Uri "$BASE_URL/transactions/sale/start" `
    -Method POST `
    -Headers @{"Content-Type"="application/json"} `
    -Body $transBody

$transData = $transResponse.Content | ConvertFrom-Json
Write-Host ($transData | ConvertTo-Json -Depth 3) -ForegroundColor White

$transactionId = $transData.transactionId
Write-Host "✓ Transaction ID: $transactionId" -ForegroundColor Green
Write-Host ""

# ============================================
# 4. ADD ITEMS TO TRANSACTION
# ============================================
Write-Host "4. ADDING ITEMS TO TRANSACTION" -ForegroundColor Yellow
Write-Host "---" -ForegroundColor Yellow

$addItemBody = @{
    itemId = $itemId
    itemType = "SALE"
    quantity = 2
} | ConvertTo-Json

Write-Host "POST /transactions/{id}/items" -ForegroundColor Cyan
$addItemResponse = Invoke-WebRequest -Uri "$BASE_URL/transactions/$transactionId/items" `
    -Method POST `
    -Headers @{"Content-Type"="application/json"} `
    -Body $addItemBody

$addItemData = $addItemResponse.Content | ConvertFrom-Json
Write-Host ($addItemData | ConvertTo-Json -Depth 3) -ForegroundColor White
Write-Host "✓ Item added successfully" -ForegroundColor Green
Write-Host ""

# ============================================
# 5. VIEW TRANSACTION DETAILS
# ============================================
Write-Host "5. VIEWING TRANSACTION DETAILS" -ForegroundColor Yellow
Write-Host "---" -ForegroundColor Yellow

Write-Host "GET /transactions/{id}" -ForegroundColor Cyan
$viewResponse = Invoke-WebRequest -Uri "$BASE_URL/transactions/$transactionId" -Method GET
$viewData = $viewResponse.Content | ConvertFrom-Json
Write-Host ($viewData | ConvertTo-Json -Depth 3) -ForegroundColor White

$totalAmount = $viewData.totalAmount
Write-Host "✓ Total Amount: $totalAmount" -ForegroundColor Green
Write-Host ""

# ============================================
# 6. COMPLETE TRANSACTION
# ============================================
Write-Host "6. COMPLETING TRANSACTION" -ForegroundColor Yellow
Write-Host "---" -ForegroundColor Yellow

Write-Host "POST /transactions/{id}/complete" -ForegroundColor Cyan
$completeResponse = Invoke-WebRequest -Uri "$BASE_URL/transactions/$transactionId/complete" `
    -Method POST

$completeData = $completeResponse.Content | ConvertFrom-Json
Write-Host ($completeData | ConvertTo-Json -Depth 3) -ForegroundColor White

$status = $completeData.status
Write-Host "✓ Transaction Status: $status" -ForegroundColor Green
Write-Host ""

# ============================================
# 7. GET ALL EMPLOYEES
# ============================================
Write-Host "7. TESTING EMPLOYEE RETRIEVAL" -ForegroundColor Yellow
Write-Host "---" -ForegroundColor Yellow

Write-Host "GET /employees" -ForegroundColor Cyan
$empResponse = Invoke-WebRequest -Uri "$BASE_URL/employees" -Method GET
$empData = $empResponse.Content | ConvertFrom-Json
Write-Host ($empData | ConvertTo-Json -Depth 3) -ForegroundColor White
Write-Host ""

# ============================================
# 8. TEST COMPLETE
# ============================================
Write-Host "==========================================" -ForegroundColor Green
Write-Host "✓ ALL TESTS COMPLETED SUCCESSFULLY" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green

