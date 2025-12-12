package com.possystem.service;

import com.possystem.entity.Customer;
import com.possystem.exception.ResourceNotFoundException;
import com.possystem.repository.CustomerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class CustomerService {
    
    @Autowired
    private CustomerRepository customerRepository;
    
    /**
     * Find or create a customer by phone number
     */
    public Customer findOrCreateCustomer(String phone) {
        return customerRepository.findByPhone(phone)
                .orElseGet(() -> createCustomer(phone));
    }
    
    /**
     * Find or create a customer by phone and name
     */
    public Customer findOrCreateCustomer(String phone, String firstName, String lastName) {
        return customerRepository.findByPhone(phone)
                .orElseGet(() -> {
                    Customer customer = new Customer(phone, firstName, lastName);
                    return customerRepository.save(customer);
                });
    }
    
    /**
     * Create a new customer
     */
    public Customer createCustomer(String phone) {
        Customer customer = new Customer(phone);
        return customerRepository.save(customer);
    }
    
    /**
     * Get customer by ID
     */
    public Customer getCustomerById(Integer customerId) {
        return customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + customerId));
    }
    
    /**
     * Get customer by phone
     */
    public Customer getCustomerByPhone(String phone) {
        return customerRepository.findByPhone(phone)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + phone));
    }
    
    /**
     * Update customer details
     */
    public Customer updateCustomer(Integer customerId, String firstName, String lastName) {
        Customer customer = getCustomerById(customerId);
        
        if (firstName != null) customer.setFirstName(firstName);
        if (lastName != null) customer.setLastName(lastName);
        
        return customerRepository.save(customer);
    }
}
