package com.possystem.service;

import com.possystem.dto.LoginResponse;
import com.possystem.entity.Employee;
import com.possystem.repository.EmployeeRepository;
import com.possystem.util.PasswordUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

/**
 * Service for handling authentication and login operations
 */
@Service
public class AuthService {
    
    @Autowired
    private EmployeeRepository employeeRepository;
    
    /**
     * Authenticate an employee by username and password
     * @param username the employee username
     * @param password the employee password (raw, not hashed)
     * @return LoginResponse with success status and employee info
     */
    public LoginResponse login(String username, String password) {
        // Look up employee by username
        Optional<Employee> employeeOpt = employeeRepository.findByUsername(username);
        
        // Check if employee exists
        if (!employeeOpt.isPresent()) {
            return new LoginResponse(false, "Invalid credentials");
        }
        
        Employee employee = employeeOpt.get();
        
        // Check if employee is active
        if (!employee.getIsActive()) {
            return new LoginResponse(false, "Invalid credentials");
        }
        
        // Validate password
        if (!PasswordUtil.validatePassword(password, employee.getPasswordHash())) {
            return new LoginResponse(false, "Invalid credentials");
        }
        
        // Get role name
        String roleName = employee.getRole() != null ? employee.getRole().getName() : "Unknown";
        
        // Return success response with employee details
        return new LoginResponse(
            true,
            employee.getEmployeeId(),
            employee.getUsername(),
            employee.getFirstName(),
            employee.getLastName(),
            roleName,
            "Login successful"
        );
    }
}
