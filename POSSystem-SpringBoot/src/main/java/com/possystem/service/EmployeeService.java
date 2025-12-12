package com.possystem.service;

import com.possystem.dto.EmployeeDTO;
import com.possystem.entity.Employee;
import com.possystem.entity.Role;
import com.possystem.exception.ResourceNotFoundException;
import com.possystem.repository.EmployeeRepository;
import com.possystem.repository.RoleRepository;
import com.possystem.util.PasswordUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class EmployeeService {
    
    @Autowired
    private EmployeeRepository employeeRepository;
    
    @Autowired
    private RoleRepository roleRepository;
    
    /**
     * Authenticate an employee by username and password
     */
    public EmployeeDTO authenticate(String username, String password) {
        Employee employee = employeeRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + username));
        
        if (!employee.getIsActive()) {
            throw new ResourceNotFoundException("Employee account is inactive");
        }
        
        if (!PasswordUtil.validatePassword(password, employee.getPasswordHash())) {
            throw new ResourceNotFoundException("Invalid password");
        }
        
        return convertToDTO(employee);
    }
    
    /**
     * Get employee by ID
     */
    public EmployeeDTO getEmployeeById(Integer employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));
        return convertToDTO(employee);
    }
    
    /**
     * Get all active employees
     */
    public List<EmployeeDTO> getAllActiveEmployees() {
        return employeeRepository.findByIsActive(true)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Create a new employee
     */
    public EmployeeDTO createEmployee(String username, Integer roleId, String firstName, 
                                     String lastName, String password) {
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + roleId));
        
        String passwordHash = PasswordUtil.hashPassword(password);
        Employee employee = new Employee(username, role, firstName, lastName, passwordHash);
        Employee saved = employeeRepository.save(employee);
        return convertToDTO(saved);
    }
    
    /**
     * Update employee details
     */
    public EmployeeDTO updateEmployee(Integer employeeId, String firstName, String lastName, 
                                     Integer roleId, Boolean isActive) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));
        
        if (firstName != null) employee.setFirstName(firstName);
        if (lastName != null) employee.setLastName(lastName);
        if (isActive != null) employee.setIsActive(isActive);
        if (roleId != null) {
            Role role = roleRepository.findById(roleId)
                    .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + roleId));
            employee.setRole(role);
        }
        
        Employee updated = employeeRepository.save(employee);
        return convertToDTO(updated);
    }
    
    /**
     * Deactivate an employee
     */
    public void deactivateEmployee(Integer employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));
        employee.setIsActive(false);
        employeeRepository.save(employee);
    }
    
    // Helper method to convert Employee to DTO
    private EmployeeDTO convertToDTO(Employee employee) {
        EmployeeDTO dto = new EmployeeDTO();
        dto.setEmployeeId(employee.getEmployeeId());
        dto.setUsername(employee.getUsername());
        dto.setFirstName(employee.getFirstName());
        dto.setLastName(employee.getLastName());
        dto.setRoleName(employee.getRole().getName());
        dto.setIsActive(employee.getIsActive());
        dto.setCreatedAt(employee.getCreatedAt());
        return dto;
    }
}
