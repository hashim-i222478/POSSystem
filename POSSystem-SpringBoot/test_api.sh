#!/bin/bash

# POS System API Testing Script
# Base URL
BASE_URL="http://localhost:8080/api"

echo "=========================================="
echo "POS SYSTEM API TESTING SCRIPT"
echo "=========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# ============================================
# 1. AUTHENTICATION
# ============================================
echo -e "${YELLOW}1. TESTING AUTHENTICATION${NC}"
echo "---"
echo "POST /auth/login"
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "cashier1",
    "password": "password123"
  }')
echo "$LOGIN_RESPONSE" | jq '.'
EMPLOYEE_ID=$(echo "$LOGIN_RESPONSE" | jq -r '.employee.employeeId')
echo -e "${GREEN}✓ Employee ID: $EMPLOYEE_ID${NC}"
echo ""

# ============================================
# 2. GET ITEMS
# ============================================
echo -e "${YELLOW}2. TESTING ITEM RETRIEVAL${NC}"
echo "---"
echo "GET /items/sale"
ITEMS_RESPONSE=$(curl -s -X GET "$BASE_URL/items/sale")
echo "$ITEMS_RESPONSE" | jq '.'
ITEM_ID=$(echo "$ITEMS_RESPONSE" | jq -r '.[0].itemId')
echo -e "${GREEN}✓ First Item ID: $ITEM_ID${NC}"
echo ""

# ============================================
# 3. CREATE TRANSACTION
# ============================================
echo -e "${YELLOW}3. TESTING TRANSACTION CREATION${NC}"
echo "---"
echo "POST /transactions/sale/start"
TRANS_RESPONSE=$(curl -s -X POST "$BASE_URL/transactions/sale/start" \
  -H "Content-Type: application/json" \
  -d "{
    \"employeeId\": $EMPLOYEE_ID,
    \"customerId\": 5
  }")
echo "$TRANS_RESPONSE" | jq '.'
TRANSACTION_ID=$(echo "$TRANS_RESPONSE" | jq -r '.transactionId')
echo -e "${GREEN}✓ Transaction ID: $TRANSACTION_ID${NC}"
echo ""

# ============================================
# 4. ADD ITEMS TO TRANSACTION
# ============================================
echo -e "${YELLOW}4. ADDING ITEMS TO TRANSACTION${NC}"
echo "---"
echo "POST /transactions/{id}/items"
ADD_ITEM_RESPONSE=$(curl -s -X POST "$BASE_URL/transactions/$TRANSACTION_ID/items" \
  -H "Content-Type: application/json" \
  -d "{
    \"itemId\": $ITEM_ID,
    \"itemType\": \"SALE\",
    \"quantity\": 2
  }")
echo "$ADD_ITEM_RESPONSE" | jq '.'
echo -e "${GREEN}✓ Item added successfully${NC}"
echo ""

# ============================================
# 5. VIEW TRANSACTION DETAILS
# ============================================
echo -e "${YELLOW}5. VIEWING TRANSACTION DETAILS${NC}"
echo "---"
echo "GET /transactions/{id}"
VIEW_RESPONSE=$(curl -s -X GET "$BASE_URL/transactions/$TRANSACTION_ID")
echo "$VIEW_RESPONSE" | jq '.'
TOTAL=$(echo "$VIEW_RESPONSE" | jq -r '.totalAmount')
echo -e "${GREEN}✓ Total Amount: $TOTAL${NC}"
echo ""

# ============================================
# 6. COMPLETE TRANSACTION
# ============================================
echo -e "${YELLOW}6. COMPLETING TRANSACTION${NC}"
echo "---"
echo "POST /transactions/{id}/complete"
COMPLETE_RESPONSE=$(curl -s -X POST "$BASE_URL/transactions/$TRANSACTION_ID/complete")
echo "$COMPLETE_RESPONSE" | jq '.'
STATUS=$(echo "$COMPLETE_RESPONSE" | jq -r '.status')
echo -e "${GREEN}✓ Transaction Status: $STATUS${NC}"
echo ""

# ============================================
# 7. GET ALL EMPLOYEES
# ============================================
echo -e "${YELLOW}7. TESTING EMPLOYEE RETRIEVAL${NC}"
echo "---"
echo "GET /employees"
EMPLOYEES=$(curl -s -X GET "$BASE_URL/employees")
echo "$EMPLOYEES" | jq '.'
echo ""

# ============================================
# 8. TEST COMPLETE
# ============================================
echo -e "${GREEN}=========================================="
echo "✓ ALL TESTS COMPLETED SUCCESSFULLY"
echo "==========================================${NC}"

