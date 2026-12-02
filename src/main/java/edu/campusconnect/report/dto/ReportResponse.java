package edu.campusconnect.report.dto;

import edu.campusconnect.report.Report;
import edu.campusconnect.report.ReportStatus;
import edu.campusconnect.report.ReportType;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public record ReportResponse(UUID id, ReportType reportType, String itemName, String category,
                             String description, String location, LocalDate itemDate,
                             String contact, ReportStatus status, LocalDateTime createdAt,
                             LocalDateTime updatedAt) {
    public static ReportResponse from(Report report) {
        return new ReportResponse(report.getId(), report.getReportType(), report.getItemName(),
                report.getCategory(), report.getDescription(), report.getLocation(),
                report.getItemDate(), report.getContact(), report.getStatus(),
                report.getCreatedAt(), report.getUpdatedAt());
    }
}
