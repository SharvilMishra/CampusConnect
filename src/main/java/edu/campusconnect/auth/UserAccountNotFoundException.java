package edu.campusconnect.auth;

import java.util.UUID;

public class UserAccountNotFoundException extends RuntimeException {
    public UserAccountNotFoundException(UUID id) { super("Account not found: " + id); }
}
