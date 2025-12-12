package com.possystem.util;

import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;

public class PasswordUtil {
    
    private static final String LEGACY_PREFIX = "LEGACY_";
    
    /**
     * Checks if a password matches the legacy format (prefixed with LEGACY_)
     */
    public static boolean isLegacyPassword(String passwordHash) {
        return passwordHash != null && passwordHash.startsWith(LEGACY_PREFIX);
    }
    
    /**
     * For legacy passwords, validate by comparing directly
     * (Legacy system uses simple prefix format)
     */
    public static boolean validateLegacyPassword(String rawPassword, String storedHash) {
        if (!isLegacyPassword(storedHash)) {
            return false;
        }
        String prefixedPassword = LEGACY_PREFIX + rawPassword;
        return prefixedPassword.equals(storedHash);
    }
    
    /**
     * Hash a password using SHA-256 (for new passwords)
     */
    public static String hashPassword(String password) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hashedBytes = md.digest(password.getBytes());
            return Base64.getEncoder().encodeToString(hashedBytes);
        } catch (Exception e) {
            throw new RuntimeException("Error hashing password", e);
        }
    }
    
    /**
     * Validate a password against a hash
     */
    public static boolean validatePassword(String rawPassword, String hash) {
        if (isLegacyPassword(hash)) {
            return validateLegacyPassword(rawPassword, hash);
        }
        return hashPassword(rawPassword).equals(hash);
    }
}
