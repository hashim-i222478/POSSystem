# Authentication & User Management Guide

## Login Information

### Legacy System Credentials
The system uses employee credentials from the database. All employees have an **Employee ID** (username) and a password stored in legacy format.

**From the database, valid credentials are:**

| Employee ID | Name | Position | Password (hint) |
|------------|------|----------|-----------------|
| 110001 | Harry Larry | Cashier | ?? |
| 110002 | Debra Cooper | Manager | lehigh2016 |
| 110003 | Clayton Watson | Cashier | ?? |
| 110004 | Seth Moss | Manager | ?? |
| 110005 | Amy Adams | Cashier | ?? |

**How passwords work:**
- Passwords are stored in the database with `LEGACY_` prefix
- For example: `LEGACY_lehigh2016` in the database
- When you login, enter just the password part without the prefix: `lehigh2016`

### Default Demo Login
```
Username: 110002
Password: lehigh2016
```

## User Management

### No Self-Registration
The system **does NOT have a self-registration page**. This is by design and matches the legacy system behavior.

**Why?** POS systems are employee-only applications. Security requires:
- Only admins can create new employee accounts
- All users must be pre-registered in the system
- This prevents unauthorized access

### Creating New Employees
1. Login as an **Admin** or **Manager**
2. Go to **Employees** page
3. Click **Add Employee** button
4. Fill in:
   - Employee ID (username)
   - Full name
   - Role (Cashier/Manager/Admin)
   - Password
5. Click **Create Employee**

## Roles & Permissions

### Cashier
- Can process sales transactions
- Can process rental transactions
- Can process return transactions
- Can view inventory
- Cannot manage employees or access admin panel

### Manager/Admin
- Can do everything a Cashier can do
- Can view reports and analytics
- Can manage employees (create, update, delete)
- Can manage inventory items
- Can view transaction history

## Troubleshooting Login Issues

### "Invalid credentials" message
**Possible causes:**
1. **Wrong Employee ID** - Use the numeric ID (e.g., 110002), not a name
2. **Wrong password** - Check the password without the LEGACY_ prefix
3. **Employee is inactive** - Contact your admin to reactivate
4. **Database not running** - Ensure SQL Server is running on localhost:1433

### How to find your Employee ID
- Contact your admin
- It's the `employee_id` in the database
- Usually 5-6 digit number starting with 11

## Password Management

### Changing Your Password
Currently, password changes must be done by administrators.

### Resetting Passwords
Contact your system administrator.

## Database Password Format

Internally, passwords are stored as:
```
LEGACY_<your_password>
```

For example, if your password is `password123`, it's stored as:
```
LEGACY_password123
```

The system automatically handles this conversion during login.

---

**Need Help?** Contact your system administrator or POS system support team.
