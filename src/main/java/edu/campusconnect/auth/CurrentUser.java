package edu.campusconnect.auth;

import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.oauth2.jwt.Jwt;

public final class CurrentUser {
    private CurrentUser() {}

    public static Jwt requireJwt(Authentication authentication) {
        if (authentication instanceof JwtAuthenticationToken token && authentication.isAuthenticated()) return token.getToken();
        throw new IllegalStateException("A Firebase-authenticated CampusConnect account is required");
    }
}
