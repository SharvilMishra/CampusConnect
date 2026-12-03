package edu.campusconnect.auth.dto;

public record AuthStateResponse(boolean authenticated, AuthUserResponse user) {}
