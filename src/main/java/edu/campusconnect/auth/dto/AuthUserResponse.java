package edu.campusconnect.auth.dto;

import edu.campusconnect.auth.UserAccount;
import java.time.LocalDateTime;
import java.util.UUID;

public record AuthUserResponse(UUID id, String email, String displayName, LocalDateTime createdAt) {
    public static AuthUserResponse from(UserAccount user) {
        return new AuthUserResponse(user.getId(), user.getEmail(), user.getDisplayName(), user.getCreatedAt());
    }
}
