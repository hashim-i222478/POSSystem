-- ============================================
-- POS System Database Schema (SQL Server)
-- ============================================
-- Production-ready DDL for SQL Server Management Studio
-- Compatible with SQL Server 2016+
-- ============================================

USE master;
GO

-- Drop database if exists (CAUTION: destroys all data)
IF EXISTS (SELECT name FROM sys.databases WHERE name = 'POSSystem')
BEGIN
    ALTER DATABASE POSSystem SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE POSSystem;
END
GO

CREATE DATABASE POSSystem;
GO

USE POSSystem;
GO

-- ============================================
-- TABLE: roles
-- ============================================
CREATE TABLE roles (
    role_id INT IDENTITY(1,1) PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE()
);
GO

-- ============================================
-- TABLE: employees
-- ============================================
CREATE TABLE employees (
    employee_id INT IDENTITY(1,1) PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    role_id INT NOT NULL REFERENCES roles(role_id),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    is_active BIT NOT NULL DEFAULT 1
);
GO

CREATE INDEX IX_employees_username ON employees(username);
CREATE INDEX IX_employees_role_id ON employees(role_id);
GO

-- ============================================
-- TABLE: employee_sessions
-- ============================================
CREATE TABLE employee_sessions (
    session_id INT IDENTITY(1,1) PRIMARY KEY,
    employee_id INT NOT NULL REFERENCES employees(employee_id),
    login_time DATETIME2 NOT NULL,
    logout_time DATETIME2 NULL,
    CONSTRAINT CK_employee_sessions_times CHECK (logout_time IS NULL OR logout_time >= login_time)
);
GO

CREATE INDEX IX_employee_sessions_employee_id ON employee_sessions(employee_id);
CREATE INDEX IX_employee_sessions_login_time ON employee_sessions(login_time);
GO

-- ============================================
-- TABLE: customers
-- ============================================
CREATE TABLE customers (
    customer_id INT IDENTITY(1,1) PRIMARY KEY,
    phone VARCHAR(20) NOT NULL UNIQUE,
    first_name VARCHAR(100) NULL,
    last_name VARCHAR(100) NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    is_active BIT NOT NULL DEFAULT 1
);
GO

CREATE INDEX IX_customers_phone ON customers(phone);
GO

-- ============================================
-- TABLE: items
-- Unified inventory (sale + rental)
-- IMPORTANT: composite PK (item_id, item_type)
-- so that sale item 1000 and rental item 1000 can coexist.
-- ============================================
CREATE TABLE items (
    item_id INT NOT NULL,
    item_type VARCHAR(10) NOT NULL CHECK (item_type IN ('SALE','RENTAL')),
    name VARCHAR(255) NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL CHECK (unit_price >= 0),
    quantity_on_hand INT NOT NULL CHECK (quantity_on_hand >= 0),
    is_active BIT NOT NULL DEFAULT 1,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_items PRIMARY KEY (item_id, item_type)
);
GO

CREATE INDEX IX_items_item_type ON items(item_type);
CREATE INDEX IX_items_name ON items(name);
GO

-- ============================================
-- TABLE: coupons
-- ============================================
CREATE TABLE coupons (
    coupon_id INT IDENTITY(1,1) PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    discount_rate DECIMAL(5,2) NOT NULL CHECK (discount_rate >= 0 AND discount_rate <= 1),
    valid_from DATE NULL,
    valid_to DATE NULL,
    usage_limit INT NULL,
    times_used INT NOT NULL DEFAULT 0,
    is_active BIT NOT NULL DEFAULT 1,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT CK_coupons_dates CHECK (valid_from IS NULL OR valid_to IS NULL OR valid_to >= valid_from)
);
GO

CREATE INDEX IX_coupons_code ON coupons(code) WHERE is_active = 1;
GO

-- ============================================
-- TABLE: transactions
-- ============================================
CREATE TABLE transactions (
    transaction_id INT IDENTITY(1,1) PRIMARY KEY,
    transaction_type VARCHAR(10) NOT NULL CHECK (transaction_type IN ('SALE','RENTAL','RETURN')),
    status VARCHAR(10) NOT NULL CHECK (status IN ('PENDING','COMPLETED','CANCELLED')),
    customer_id INT NULL REFERENCES customers(customer_id),
    employee_id INT NULL REFERENCES employees(employee_id),
    coupon_id INT NULL REFERENCES coupons(coupon_id),
    original_transaction_id INT NULL REFERENCES transactions(transaction_id),
    started_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    completed_at DATETIME2 NULL,
    subtotal DECIMAL(10,2) NULL,
    tax_amount DECIMAL(10,2) NULL,
    total_amount DECIMAL(10,2) NULL,
    notes VARCHAR(MAX) NULL,
    CONSTRAINT CK_transactions_times CHECK (completed_at IS NULL OR completed_at >= started_at),
    CONSTRAINT CK_transactions_amounts CHECK (
        (status = 'PENDING' AND subtotal IS NULL AND tax_amount IS NULL AND total_amount IS NULL) OR
        (status IN ('COMPLETED','CANCELLED'))
    )
);
GO

CREATE INDEX IX_transactions_status ON transactions(status);
CREATE INDEX IX_transactions_type ON transactions(transaction_type);
CREATE INDEX IX_transactions_customer_id ON transactions(customer_id);
CREATE INDEX IX_transactions_employee_id ON transactions(employee_id);
CREATE INDEX IX_transactions_started_at ON transactions(started_at);
CREATE INDEX IX_transactions_completed_at ON transactions(completed_at) WHERE completed_at IS NOT NULL;
GO

-- ============================================
-- TABLE: transaction_lines
-- NOTE: now references (item_id, item_type)
-- ============================================
CREATE TABLE transaction_lines (
    transaction_line_id INT IDENTITY(1,1) PRIMARY KEY,
    transaction_id INT NOT NULL REFERENCES transactions(transaction_id) ON DELETE CASCADE,
    item_id INT NOT NULL,
    item_type VARCHAR(10) NOT NULL CHECK (item_type IN ('SALE','RENTAL')),
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10,2) NOT NULL,
    line_total DECIMAL(10,2) NOT NULL,
    due_date DATE NULL,
    returned BIT NOT NULL DEFAULT 0,
    return_date DATE NULL,
    original_line_id INT NULL REFERENCES transaction_lines(transaction_line_id),
    CONSTRAINT FK_transaction_lines_items FOREIGN KEY (item_id, item_type)
        REFERENCES items(item_id, item_type),
    CONSTRAINT CK_transaction_lines_return_date CHECK (returned = 0 OR return_date IS NOT NULL)
);
GO

CREATE INDEX IX_transaction_lines_transaction_id ON transaction_lines(transaction_id);
CREATE INDEX IX_transaction_lines_item ON transaction_lines(item_id, item_type);
CREATE INDEX IX_transaction_lines_due_date ON transaction_lines(due_date) WHERE due_date IS NOT NULL;
CREATE INDEX IX_transaction_lines_returned ON transaction_lines(returned) WHERE returned = 0;
GO

-- ============================================
-- TABLE: coupon_redemptions
-- ============================================
CREATE TABLE coupon_redemptions (
    coupon_redemption_id INT IDENTITY(1,1) PRIMARY KEY,
    coupon_id INT NOT NULL REFERENCES coupons(coupon_id),
    transaction_id INT NOT NULL REFERENCES transactions(transaction_id),
    redeemed_at DATETIME2 NOT NULL DEFAULT GETDATE()
);
GO

CREATE INDEX IX_coupon_redemptions_coupon_id ON coupon_redemptions(coupon_id);
CREATE INDEX IX_coupon_redemptions_transaction_id ON coupon_redemptions(transaction_id);
GO

-- ============================================
-- TABLE: inventory_adjustments
-- NOTE: now references (item_id, item_type)
-- ============================================
CREATE TABLE inventory_adjustments (
    adjustment_id INT IDENTITY(1,1) PRIMARY KEY,
    item_id INT NOT NULL,
    item_type VARCHAR(10) NOT NULL CHECK (item_type IN ('SALE','RENTAL')),
    employee_id INT NULL REFERENCES employees(employee_id),
    delta_quantity INT NOT NULL,
    reason VARCHAR(255) NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_inventory_adjustments_items FOREIGN KEY (item_id, item_type)
        REFERENCES items(item_id, item_type)
);
GO

CREATE INDEX IX_inventory_adjustments_item ON inventory_adjustments(item_id, item_type);
CREATE INDEX IX_inventory_adjustments_created_at ON inventory_adjustments(created_at);
GO

-- ============================================
-- SEED DATA: roles
-- ============================================
INSERT INTO roles (name) VALUES ('Admin');
INSERT INTO roles (name) VALUES ('Cashier');
GO

-- ============================================
-- VIEWS
-- ============================================

-- Active pending transactions (replaces temp.txt)
CREATE VIEW vw_pending_transactions AS
SELECT 
    t.transaction_id,
    t.transaction_type,
    t.customer_id,
    c.phone AS customer_phone,
    t.employee_id,
    e.first_name + ' ' + e.last_name AS employee_name,
    t.started_at,
    COUNT(tl.transaction_line_id) AS line_count
FROM transactions t
LEFT JOIN customers c ON t.customer_id = c.customer_id
LEFT JOIN employees e ON t.employee_id = e.employee_id
LEFT JOIN transaction_lines tl ON t.transaction_id = tl.transaction_id
WHERE t.status = 'PENDING'
GROUP BY 
    t.transaction_id, t.transaction_type, t.customer_id, c.phone,
    t.employee_id, e.first_name, e.last_name, t.started_at;
GO

-- Overdue rentals
CREATE VIEW vw_overdue_rentals AS
SELECT 
    t.transaction_id,
    c.phone AS customer_phone,
    c.first_name + ' ' + c.last_name AS customer_name,
    i.name AS item_name,
    tl.due_date,
    DATEDIFF(DAY, tl.due_date, GETDATE()) AS days_overdue,
    i.unit_price AS daily_rate
FROM transaction_lines tl
JOIN transactions t ON tl.transaction_id = t.transaction_id
JOIN customers c ON t.customer_id = c.customer_id
JOIN items i ON tl.item_id = i.item_id 
            AND tl.item_type = i.item_type
WHERE t.transaction_type = 'RENTAL'
  AND t.status = 'COMPLETED'
  AND tl.returned = 0
  AND tl.due_date < CAST(GETDATE() AS DATE)
  AND tl.item_type = 'RENTAL';
GO

-- Inventory summary
CREATE VIEW vw_inventory_summary AS
SELECT 
    i.item_id,
    i.name,
    i.item_type,
    i.unit_price,
    i.quantity_on_hand,
    COALESCE(SUM(CASE WHEN t.status = 'PENDING' THEN tl.quantity ELSE 0 END), 0) AS pending_quantity,
    i.quantity_on_hand - COALESCE(SUM(CASE WHEN t.status = 'PENDING' THEN tl.quantity ELSE 0 END), 0) AS available_quantity
FROM items i
LEFT JOIN transaction_lines tl 
    ON i.item_id = tl.item_id AND i.item_type = tl.item_type
LEFT JOIN transactions t ON tl.transaction_id = t.transaction_id
WHERE i.is_active = 1
GROUP BY i.item_id, i.name, i.item_type, i.unit_price, i.quantity_on_hand;
GO

-- ============================================
-- STORED PROCEDURES
-- ============================================

-- Complete a pending transaction
CREATE PROCEDURE sp_complete_transaction
    @transaction_id INT,
    @employee_id INT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRANSACTION;
    BEGIN TRY
        DECLARE @subtotal DECIMAL(10,2);
        DECLARE @tax_rate DECIMAL(5,4) = 0.06; -- 6% sales tax
        DECLARE @tax_amount DECIMAL(10,2);
        DECLARE @total_amount DECIMAL(10,2);
        DECLARE @coupon_id INT;
        DECLARE @discount_rate DECIMAL(5,2);

        -- Calculate totals
        SELECT @subtotal = SUM(line_total)
        FROM transaction_lines
        WHERE transaction_id = @transaction_id;

        -- Apply coupon if present
        SELECT @coupon_id = coupon_id FROM transactions WHERE transaction_id = @transaction_id;
        IF @coupon_id IS NOT NULL
        BEGIN
            SELECT @discount_rate = discount_rate FROM coupons WHERE coupon_id = @coupon_id;
            SET @subtotal = @subtotal * (1 - @discount_rate);
            
            -- Record redemption
            INSERT INTO coupon_redemptions (coupon_id, transaction_id)
            VALUES (@coupon_id, @transaction_id);
            
            -- Increment usage count
            UPDATE coupons SET times_used = times_used + 1 WHERE coupon_id = @coupon_id;
        END

        SET @tax_amount = @subtotal * @tax_rate;
        SET @total_amount = @subtotal + @tax_amount;

        -- Update transaction
        UPDATE transactions
        SET status = 'COMPLETED',
            completed_at = GETDATE(),
            employee_id = @employee_id,
            subtotal = @subtotal,
            tax_amount = @tax_amount,
            total_amount = @total_amount
        WHERE transaction_id = @transaction_id;

        -- Update inventory
        UPDATE i
        SET quantity_on_hand = i.quantity_on_hand - tl.quantity,
            updated_at = GETDATE()
        FROM items i
        JOIN transaction_lines tl 
            ON i.item_id = tl.item_id 
           AND i.item_type = tl.item_type
        WHERE tl.transaction_id = @transaction_id;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

PRINT 'Database schema created successfully!';
PRINT 'Next step: Run the migration script to import legacy data.';
GO
