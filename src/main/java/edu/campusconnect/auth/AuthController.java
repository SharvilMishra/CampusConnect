package edu.campusconnect.auth;

import edu.campusconnect.auth.dto.AuthProvidersResponse;
import edu.campusconnect.auth.dto.AuthStateResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AccountService accountService;
    public AuthController(AccountService accountService) { this.accountService = accountService; }

    @GetMapping("/providers")
    public AuthProvidersResponse providers() { return new AuthProvidersResponse(true, true); }

    @GetMapping("/me")
    public AuthStateResponse current(Authentication authentication) {
        if (!(authentication != null && authentication.getPrincipal() instanceof Jwt jwt)) return new AuthStateResponse(false, null);
        return new AuthStateResponse(true, accountService.response(accountService.syncFirebaseUser(jwt)));
    }
}
