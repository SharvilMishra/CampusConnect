package edu.campusconnect.auth;

import edu.campusconnect.auth.dto.AuthUserResponse;
import edu.campusconnect.auth.dto.ProfileUpdateRequest;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {
    private final AccountService accountService;
    public ProfileController(AccountService accountService) { this.accountService = accountService; }

    @GetMapping
    public AuthUserResponse get(Authentication authentication) {
        return accountService.response(accountService.syncFirebaseUser(CurrentUser.requireJwt(authentication)));
    }

    @PatchMapping
    public AuthUserResponse update(@Valid @RequestBody ProfileUpdateRequest request, Authentication authentication) {
        UserAccount account = accountService.syncFirebaseUser(CurrentUser.requireJwt(authentication));
        return accountService.updateProfile(account, request);
    }
}
