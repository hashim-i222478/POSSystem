-- ============================================
-- POS System Data Migration Script (SQL Server)
-- ============================================

USE POSSystem;
GO

SET NOCOUNT ON;
GO

-- ============================================
-- RESET BLOCK (SAFE RE-RUN WHILE TESTING)
-- ============================================
PRINT 'Clearing previously migrated data...';
GO

BEGIN TRANSACTION;
    DELETE FROM transaction_lines;
    DELETE FROM coupon_redemptions;
    DELETE FROM inventory_adjustments;
    DELETE FROM employee_sessions;

    DELETE FROM transactions;
    DELETE FROM customers;
    DELETE FROM items;
    DELETE FROM coupons;
    DELETE FROM employees;
COMMIT TRANSACTION;

PRINT 'Cleanup complete.';
GO

-- ============================================
-- STEP 1: Create staging tables
-- ============================================

PRINT 'Creating staging tables...';
GO

CREATE TABLE #staging_employees (
    username   VARCHAR(50),
    position   VARCHAR(50),
    first_name VARCHAR(100),
    last_name  VARCHAR(100),
    password   VARCHAR(MAX)
);

CREATE TABLE #staging_items_sale (
    item_id  INT,
    name     VARCHAR(255),
    price    VARCHAR(50),
    quantity VARCHAR(MAX)
);

CREATE TABLE #staging_items_rental (
    item_id  INT,
    name     VARCHAR(255),
    price    VARCHAR(50),
    quantity VARCHAR(MAX)
);

CREATE TABLE #staging_customers (
    raw_line VARCHAR(MAX)
);

CREATE TABLE #staging_sales (
    sale_timestamp VARCHAR(50),
    sale_block     VARCHAR(MAX)
);

CREATE TABLE #staging_sessions (
    log_line VARCHAR(500)
);

CREATE TABLE #staging_coupons (
    code VARCHAR(MAX)
);

PRINT 'Staging tables created.';
GO

-- ============================================
-- STEP 2: BULK INSERT
-- ============================================

PRINT 'Importing employeeDatabase.txt...';
GO
BULK INSERT #staging_employees
FROM 'C:\University\SREng\Point-of-Sale-System-master\Database\employeeDatabase.txt'
WITH (
    FIELDTERMINATOR = ' ',
    ROWTERMINATOR   = '0x0a',
    FIRSTROW        = 1,
    TABLOCK
);
PRINT CAST(@@ROWCOUNT AS VARCHAR(20)) + ' employee records staged.';
GO

PRINT 'Importing itemDatabase.txt...';
GO
BULK INSERT #staging_items_sale
FROM 'C:\University\SREng\Point-of-Sale-System-master\Database\itemDatabase.txt'
WITH (
    FIELDTERMINATOR = ' ',
    ROWTERMINATOR   = '0x0a',
    FIRSTROW        = 1,
    TABLOCK
);
PRINT CAST(@@ROWCOUNT AS VARCHAR(20)) + ' sale item records staged.';
GO

PRINT 'Importing rentalDatabase.txt...';
GO
BULK INSERT #staging_items_rental
FROM 'C:\University\SREng\Point-of-Sale-System-master\Database\rentalDatabase.txt'
WITH (
    FIELDTERMINATOR = ' ',
    ROWTERMINATOR   = '0x0a',
    FIRSTROW        = 1,
    TABLOCK
);
PRINT CAST(@@ROWCOUNT AS VARCHAR(20)) + ' rental item records staged.';
GO

PRINT 'Importing couponNumber.txt...';
GO
BULK INSERT #staging_coupons
FROM 'C:\University\SREng\Point-of-Sale-System-master\Database\couponNumber.txt'
WITH (
    ROWTERMINATOR   = '0x0a',
    FIRSTROW        = 1,
    TABLOCK
);
PRINT CAST(@@ROWCOUNT AS VARCHAR(20)) + ' coupon codes staged.';
GO

PRINT 'Importing userDatabase.txt (complex format)...';
GO
BULK INSERT #staging_customers
FROM 'C:\University\SREng\Point-of-Sale-System-master\Database\userDatabase.txt'
WITH (
    ROWTERMINATOR   = '0x0a',
    FIRSTROW        = 1,
    TABLOCK
);
PRINT CAST(@@ROWCOUNT AS VARCHAR(20)) + ' raw customer lines staged.';
GO

-- ============================================
-- STEP 3: Employees
-- ============================================

PRINT 'Migrating employees...';
GO
BEGIN TRANSACTION;
BEGIN TRY
    INSERT INTO employees (username, role_id, first_name, last_name, password_hash, is_active)
    SELECT 
        se.username,
        CASE 
            WHEN se.position = 'Admin'   THEN (SELECT role_id FROM roles WHERE name = 'Admin')
            WHEN se.position = 'Cashier' THEN (SELECT role_id FROM roles WHERE name = 'Cashier')
            ELSE (SELECT role_id FROM roles WHERE name = 'Cashier')
        END AS role_id,
        se.first_name,
        se.last_name,
        SUBSTRING('LEGACY_' + ISNULL(se.password, ''), 1, 255) AS password_hash,
        1 AS is_active
    FROM #staging_employees se;

    PRINT CAST(@@ROWCOUNT AS VARCHAR(20)) + ' employees migrated.';
    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    ROLLBACK TRANSACTION;
    PRINT 'ERROR migrating employees: ' + ERROR_MESSAGE();
    THROW;
END CATCH
GO

-- ============================================
-- STEP 4: Items
-- ============================================

PRINT 'Migrating items (sale + rental)...';
GO
BEGIN TRANSACTION;
BEGIN TRY
    INSERT INTO items (item_id, item_type, name, unit_price, quantity_on_hand, is_active)
    SELECT 
        item_id,
        'SALE' AS item_type,
        name,
        TRY_CAST(LTRIM(RTRIM(price))    AS DECIMAL(10,2)) AS unit_price,
        TRY_CAST(LTRIM(RTRIM(quantity)) AS INT)           AS quantity_on_hand,
        1
    FROM #staging_items_sale
    WHERE TRY_CAST(LTRIM(RTRIM(price))    AS DECIMAL(10,2)) IS NOT NULL
      AND TRY_CAST(LTRIM(RTRIM(quantity)) AS INT)           IS NOT NULL;

    DECLARE @sale_count INT = @@ROWCOUNT;

    INSERT INTO items (item_id, item_type, name, unit_price, quantity_on_hand, is_active)
    SELECT 
        item_id,
        'RENTAL' AS item_type,
        name,
        TRY_CAST(LTRIM(RTRIM(price))    AS DECIMAL(10,2)) AS unit_price,
        TRY_CAST(LTRIM(RTRIM(quantity)) AS INT)           AS quantity_on_hand,
        1
    FROM #staging_items_rental
    WHERE TRY_CAST(LTRIM(RTRIM(price))    AS DECIMAL(10,2)) IS NOT NULL
      AND TRY_CAST(LTRIM(RTRIM(quantity)) AS INT)           IS NOT NULL;

    DECLARE @rental_count INT = @@ROWCOUNT;

    PRINT CAST(@sale_count AS VARCHAR(20)) 
        + ' sale items + ' 
        + CAST(@rental_count AS VARCHAR(20)) 
        + ' rental items migrated.';
    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    ROLLBACK TRANSACTION;
    PRINT 'ERROR migrating items: ' + ERROR_MESSAGE();
    THROW;
END CATCH
GO

-- ============================================
-- STEP 5: Coupons
-- ============================================

PRINT 'Migrating coupons...';
GO
BEGIN TRANSACTION;
BEGIN TRY
    INSERT INTO coupons (code, discount_rate, is_active)
    SELECT 
        SUBSTRING(LTRIM(RTRIM(code)), 1, 50),
        0.10,
        1
    FROM #staging_coupons
    WHERE code IS NOT NULL
      AND LTRIM(RTRIM(code)) <> '';

    PRINT CAST(@@ROWCOUNT AS VARCHAR(20)) + ' coupons migrated (10% discount rate).';
    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    ROLLBACK TRANSACTION;
    PRINT 'ERROR migrating coupons: ' + ERROR_MESSAGE();
    THROW;
END CATCH
GO

-- ============================================
-- STEP 6: Customers
-- ============================================

PRINT 'Migrating customers...';
GO
BEGIN TRANSACTION;
BEGIN TRY
    INSERT INTO customers (phone, is_active)
    SELECT DISTINCT
        LEFT(raw_line, CHARINDEX(' ', raw_line + ' ') - 1) AS clean_phone,
        1
    FROM #staging_customers
    WHERE raw_line IS NOT NULL
      AND raw_line NOT LIKE 'Phone%'   -- skip header
      AND LEN(LTRIM(RTRIM(raw_line))) > 0;

    PRINT CAST(@@ROWCOUNT AS VARCHAR(20)) + ' customers migrated.';
    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    ROLLBACK TRANSACTION;
    PRINT 'ERROR migrating customers: ' + ERROR_MESSAGE();
    THROW;
END CATCH
GO

-- ============================================
-- STEP 7: Historical rental transactions (SAFE)
-- ============================================

PRINT 'Migrating historical rental transactions (complex parsing)...';
PRINT 'This may take several minutes...';
GO

BEGIN TRANSACTION;
BEGIN TRY
    DECLARE @phone        VARCHAR(20);
    DECLARE @rental_data  VARCHAR(MAX);
    DECLARE @customer_id  INT;
    DECLARE @transaction_id INT;
    DECLARE @token        VARCHAR(100);
    DECLARE @item_id      INT;
    DECLARE @due_date_str VARCHAR(20);
    DECLARE @due_date     DATE;
    DECLARE @returned_str VARCHAR(10);
    DECLARE @returned     BIT;
    DECLARE @token_end    INT;
    DECLARE @unit_price   DECIMAL(10,2);

    DECLARE customer_cursor CURSOR FOR
    SELECT 
        LEFT(raw_line, CHARINDEX(' ', raw_line + ' ') - 1) AS clean_phone,
        SUBSTRING(raw_line, CHARINDEX(' ', raw_line + ' ') + 1, LEN(raw_line)) AS rental_tokens
    FROM #staging_customers
    WHERE raw_line IS NOT NULL
      AND raw_line NOT LIKE 'Phone%'
      AND CHARINDEX(' ', raw_line) > 0;

    OPEN customer_cursor;
    FETCH NEXT FROM customer_cursor INTO @phone, @rental_data;

    WHILE @@FETCH_STATUS = 0
    BEGIN
        SELECT @customer_id = customer_id FROM customers WHERE phone = @phone;

        IF @customer_id IS NULL
        BEGIN
            FETCH NEXT FROM customer_cursor INTO @phone, @rental_data;
            CONTINUE; -- safety: skip unknown customer
        END

        SET @rental_data = LTRIM(RTRIM(@rental_data)) + ' ';

        WHILE LEN(@rental_data) > 0
        BEGIN
            SET @token_end = CHARINDEX(' ', @rental_data);
            IF @token_end <= 1
                BREAK;

            SET @token = LEFT(@rental_data, @token_end - 1);
            SET @rental_data = SUBSTRING(@rental_data, @token_end + 1, LEN(@rental_data));

            IF CHARINDEX(',', @token) > 0
            BEGIN
                -- item_id
                SET @item_id = TRY_CONVERT(INT, LEFT(@token, CHARINDEX(',', @token) - 1));
                IF @item_id IS NULL CONTINUE;

                SET @token = SUBSTRING(@token, CHARINDEX(',', @token) + 1, LEN(@token));

                -- due date
                SET @due_date_str = LEFT(@token, CHARINDEX(',', @token) - 1);
                SET @token = SUBSTRING(@token, CHARINDEX(',', @token) + 1, LEN(@token));

                SET @due_date = TRY_CONVERT(DATE, @due_date_str, 101);
                IF @due_date IS NULL SET @due_date = '2015-01-01';

                -- returned flag
                SET @returned_str = @token;
                SET @returned = CASE WHEN LOWER(@returned_str) = 'true' THEN 1 ELSE 0 END;

                -- rental item must exist; we only record rentals for items defined as RENTAL
                SELECT @unit_price = unit_price
                FROM items
                WHERE item_id = @item_id
                  AND item_type = 'RENTAL';

                IF @unit_price IS NULL
                    CONTINUE;  -- skip tokens for items that aren't rental items

                -- create transaction
                INSERT INTO transactions (
                    transaction_type,
                    status,
                    customer_id,
                    employee_id,
                    started_at,
                    completed_at,
                    subtotal,
                    tax_amount,
                    total_amount
                )
                VALUES (
                    'RENTAL',
                    'COMPLETED',
                    @customer_id,
                    NULL,
                    DATEADD(DAY, -30, @due_date),
                    DATEADD(DAY, -30, @due_date),
                    @unit_price,
                    0.00,
                    @unit_price
                );

                SET @transaction_id = SCOPE_IDENTITY();

                INSERT INTO transaction_lines (
                    transaction_id,
                    item_id,
                    item_type,
                    quantity,
                    unit_price,
                    line_total,
                    due_date,
                    returned,
                    return_date
                )
                VALUES (
                    @transaction_id,
                    @item_id,
                    'RENTAL',
                    1,
                    @unit_price,
                    @unit_price,
                    @due_date,
                    @returned,
                    CASE WHEN @returned = 1 THEN @due_date ELSE NULL END
                );
            END
        END

        FETCH NEXT FROM customer_cursor INTO @phone, @rental_data;
    END

    CLOSE customer_cursor;
    DEALLOCATE customer_cursor;

    PRINT 'Historical rental transactions migrated.';
    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF CURSOR_STATUS('global','customer_cursor') >= 0
    BEGIN
        CLOSE customer_cursor;
        DEALLOCATE customer_cursor;
    END
    ROLLBACK TRANSACTION;
    PRINT 'ERROR migrating rentals: ' + ERROR_MESSAGE();
    THROW;
END CATCH
GO

-- ============================================
-- STEP 8: Summary
-- ============================================

PRINT '';
PRINT '============================================';
PRINT 'MIGRATION SUMMARY:';
PRINT '============================================';
SELECT 'Employees'         AS entity, COUNT(*) AS count FROM employees
UNION ALL SELECT 'Customers',          COUNT(*) FROM customers
UNION ALL SELECT 'Items',              COUNT(*) FROM items
UNION ALL SELECT 'Coupons',            COUNT(*) FROM coupons
UNION ALL SELECT 'Transactions',       COUNT(*) FROM transactions
UNION ALL SELECT 'Transaction Lines',  COUNT(*) FROM transaction_lines
UNION ALL SELECT 'Sessions',           COUNT(*) FROM employee_sessions;
PRINT '';
PRINT 'Core migration complete!';
GO

-- ============================================
-- STEP 9: Drop staging tables
-- ============================================

DROP TABLE IF EXISTS #staging_employees;
DROP TABLE IF EXISTS #staging_items_sale;
DROP TABLE IF EXISTS #staging_items_rental;
DROP TABLE IF EXISTS #staging_customers;
DROP TABLE IF EXISTS #staging_sales;
DROP TABLE IF EXISTS #staging_sessions;
DROP TABLE IF EXISTS #staging_coupons;

PRINT 'Staging tables dropped.';
GO
