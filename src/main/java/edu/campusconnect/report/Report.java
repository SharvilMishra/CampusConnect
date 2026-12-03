package edu.campusconnect.report;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;
import edu.campusconnect.auth.UserAccount;

@Entity
@Table(name = "reports", indexes = {
        @Index(name = "idx_reports_type_status", columnList = "report_type,status"),
        @Index(name = "idx_reports_category", columnList = "category")
})
public class Report {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(name = "report_type", nullable = false, length = 8)
    private ReportType reportType;

    @Column(name = "item_name", nullable = false, length = 120)
    private String itemName;

    @Column(nullable = false, length = 60)
    private String category;

    @Column(nullable = false, length = 1500)
    private String description;

    @Column(nullable = false, length = 120)
    private String location;

    @Column(name = "item_date", nullable = false)
    private LocalDate itemDate;

    @Column(length = 160)
    private String contact;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 12)
    private ReportStatus status = ReportStatus.ACTIVE;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reporter_id")
    private UserAccount reporter;

    protected Report() {}

    public Report(ReportType reportType, String itemName, String category, String description,
                  String location, LocalDate itemDate, String contact) {
        this.reportType = reportType;
        this.itemName = itemName.trim();
        this.category = category.trim();
        this.description = description.trim();
        this.location = location.trim();
        this.itemDate = itemDate;
        this.contact = contact == null || contact.isBlank() ? null : contact.trim();
        this.status = ReportStatus.ACTIVE;
    }

    public Report(ReportType reportType, String itemName, String category, String description,
                  String location, LocalDate itemDate, String contact, UserAccount reporter) {
        this(reportType, itemName, category, description, location, itemDate, contact);
        this.reporter = reporter;
    }

    @PrePersist
    void onCreate() { createdAt = updatedAt = LocalDateTime.now(); }

    @PreUpdate
    void onUpdate() { updatedAt = LocalDateTime.now(); }

    public UUID getId() { return id; }
    public ReportType getReportType() { return reportType; }
    public String getItemName() { return itemName; }
    public String getCategory() { return category; }
    public String getDescription() { return description; }
    public String getLocation() { return location; }
    public LocalDate getItemDate() { return itemDate; }
    public String getContact() { return contact; }
    public ReportStatus getStatus() { return status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public UserAccount getReporter() { return reporter; }

    public void resolve() { this.status = ReportStatus.RESOLVED; }
}
