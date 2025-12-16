package com.database.federation.user;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.regex.Pattern;

@Service
public class PasswordService {

    private final BCryptPasswordEncoder bCryptPasswordEncoder;
    
    // Password validation patterns
    private static final Pattern UPPERCASE_PATTERN = Pattern.compile(".*[A-Z].*");
    private static final Pattern LOWERCASE_PATTERN = Pattern.compile(".*[a-z].*");
    private static final Pattern DIGIT_PATTERN = Pattern.compile(".*[0-9].*");
    private static final Pattern SPECIAL_CHAR_PATTERN = Pattern.compile(".*[~`!@#$%^&*()_\\-+={}\\[\\]|\\\\:;\"'<,>.?/].*");

    public PasswordService() {
        this.bCryptPasswordEncoder = new BCryptPasswordEncoder();
    }

    public String hashPassword(String password) {
        return bCryptPasswordEncoder.encode(password);
    }

    public boolean matchesPassword(String rawPassword, String encodedPassword) {
        return bCryptPasswordEncoder.matches(rawPassword, encodedPassword);
    }
    
    /**
     * Validates password against strong security requirements:
     * - At least 8 characters
     * - Contains uppercase letters (A-Z)
     * - Contains lowercase letters (a-z)
     * - Contains numbers (0-9)
     * - Contains special characters (~`!@#$%^&*()_-+={[}]|\:;"'<,>.?/)
     * 
     * @param password The password to validate
     * @return true if password meets all requirements, false otherwise
     */
    public boolean isValidPassword(String password) {
        if (password == null || password.length() < 8) {
            return false;
        }
        
        return UPPERCASE_PATTERN.matcher(password).matches() &&
               LOWERCASE_PATTERN.matcher(password).matches() &&
               DIGIT_PATTERN.matcher(password).matches() &&
               SPECIAL_CHAR_PATTERN.matcher(password).matches();
    }
    
    /**
     * Gets detailed password validation error message
     * 
     * @param password The password to validate
     * @return Error message describing what's missing, or null if valid
     */
    public String getPasswordValidationError(String password) {
        if (password == null || password.isEmpty()) {
            return "Password is required";
        }
        
        if (password.length() < 8) {
            return "Password must be at least 8 characters long";
        }
        
        if (!UPPERCASE_PATTERN.matcher(password).matches()) {
            return "Password must contain at least one uppercase letter (A-Z)";
        }
        
        if (!LOWERCASE_PATTERN.matcher(password).matches()) {
            return "Password must contain at least one lowercase letter (a-z)";
        }
        
        if (!DIGIT_PATTERN.matcher(password).matches()) {
            return "Password must contain at least one number (0-9)";
        }
        
        if (!SPECIAL_CHAR_PATTERN.matcher(password).matches()) {
            return "Password must contain at least one special character (~`!@#$%^&*()_-+={[}]|\\:;\"'<,>.?/)";
        }
        
        return null; // Password is valid
    }
}