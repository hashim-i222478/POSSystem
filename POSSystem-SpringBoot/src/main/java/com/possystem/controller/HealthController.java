package com.possystem.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestMethod;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * Health check and system status controller
 */
@RestController
@RequestMapping("/health")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:8080"}, allowedHeaders = "*", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS}, allowCredentials = "true", maxAge = 3600)
public class HealthController {

    /**
     * Basic health check endpoint
     * @return Status response indicating if system is running
     */
    @GetMapping("/check")
    public ResponseEntity<Map<String, Object>> healthCheck() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "UP");
        response.put("timestamp", LocalDateTime.now());
        response.put("message", "Point-of-Sale system is running");
        return ResponseEntity.ok(response);
    }

    /**
     * Detailed system status endpoint
     * @return Comprehensive system information
     */
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getSystemStatus() {
        Map<String, Object> response = new HashMap<>();
        
        response.put("status", "UP");
        response.put("timestamp", LocalDateTime.now());
        response.put("service", "Point-of-Sale System");
        response.put("version", "1.0.0");
        response.put("environment", "development");
        
        // System info
        Map<String, Object> systemInfo = new HashMap<>();
        systemInfo.put("javaVersion", System.getProperty("java.version"));
        systemInfo.put("osName", System.getProperty("os.name"));
        systemInfo.put("osVersion", System.getProperty("os.version"));
        systemInfo.put("totalMemory", Runtime.getRuntime().totalMemory() / (1024 * 1024) + " MB");
        systemInfo.put("freeMemory", Runtime.getRuntime().freeMemory() / (1024 * 1024) + " MB");
        response.put("systemInfo", systemInfo);
        
        // API endpoints
        Map<String, String> endpoints = new HashMap<>();
        endpoints.put("login", "POST /api/auth/login");
        endpoints.put("health", "GET /api/health/check");
        endpoints.put("status", "GET /api/health/status");
        endpoints.put("employees", "GET /api/employees");
        endpoints.put("items", "GET /api/items/sale");
        response.put("availableEndpoints", endpoints);
        
        return ResponseEntity.ok(response);
    }

    /**
     * Quick ping endpoint to verify connectivity
     * @return Simple pong response
     */
    @GetMapping("/ping")
    public ResponseEntity<Map<String, String>> ping() {
        Map<String, String> response = new HashMap<>();
        response.put("pong", "System is responsive");
        return ResponseEntity.ok(response);
    }
}
