package edu.campusconnect.auth;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "user_accounts", uniqueConstraints = {
        @UniqueConstraint(name = "uk_user_accounts_email", columnNames = "email"),
        @UniqueConstraint(name = "uk_user_accounts_firebase_uid", columnNames = "firebase_uid")
})
public class UserAccount {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 254)
    private String email;

    @Column(name = "display_name", nullable = false, length = 80)
    private String displayName;

    @Column(name = "firebase_uid", nullable = false, unique = true, length = 128)
    private String firebaseUid;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    protected UserAccount() {}

    public UserAccount(String firebaseUid, String email, String displayName) {
        this.firebaseUid = firebaseUid;
        this.email = email.trim().toLowerCase(java.util.Locale.ROOT);
        this.displayName = displayName.trim();
    }

    @PrePersist
    void onCreate() { createdAt = LocalDateTime.now(); }

    public UUID getId() { return id; }
    public String getEmail() { return email; }
    public String getDisplayName() { return displayName; }
    public String getFirebaseUid() { return firebaseUid; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void updateDisplayName(String displayName) { this.displayName = displayName.trim(); }
    public void updateEmail(String email) { this.email = email.trim().toLowerCase(java.util.Locale.ROOT); }
}
