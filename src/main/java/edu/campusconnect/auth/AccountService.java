package edu.campusconnect.auth;

import edu.campusconnect.auth.dto.AuthUserResponse;
import edu.campusconnect.auth.dto.ProfileUpdateRequest;
import java.util.Locale;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
public class AccountService {
    private final UserAccountRepository repository;

    public AccountService(UserAccountRepository repository) { this.repository = repository; }

    @Transactional
    public UserAccount syncFirebaseUser(Jwt jwt) {
        String uid = jwt.getSubject();
        String email = jwt.getClaimAsString("email");
        if (!StringUtils.hasText(uid) || !StringUtils.hasText(email) || email.length() > 254
                || email.indexOf('@') < 1 || email.indexOf('@') == email.length() - 1) {
            throw new IllegalArgumentException("The Firebase account must include a valid email address");
        }
        email = email.trim().toLowerCase(Locale.ROOT);
        String displayName = safeName(jwt.getClaimAsString("name"), email);
        UserAccount account = repository.findByFirebaseUid(uid).orElse(null);
        if (account != null) {
            if (!account.getEmail().equals(email)) account.updateEmail(email);
            return repository.save(account);
        }
        if (repository.existsByEmailIgnoreCase(email)) throw new EmailAlreadyRegisteredException();
        return repository.save(new UserAccount(uid, email, displayName));
    }

    @Transactional(readOnly = true)
    public AuthUserResponse response(UserAccount account) { return AuthUserResponse.from(account); }

    @Transactional
    public AuthUserResponse updateProfile(UserAccount account, ProfileUpdateRequest request) {
        account.updateDisplayName(request.displayName());
        return AuthUserResponse.from(repository.save(account));
    }

    private String safeName(String name, String email) {
        return StringUtils.hasText(name) ? name.trim() : email.substring(0, email.indexOf('@'));
    }
}
