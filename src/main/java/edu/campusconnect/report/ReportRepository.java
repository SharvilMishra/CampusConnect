package edu.campusconnect.report;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface ReportRepository extends JpaRepository<Report, UUID> {
    List<Report> findByStatusOrderByCreatedAtDesc(ReportStatus status);
    List<Report> findByReportTypeAndStatusOrderByCreatedAtDesc(ReportType reportType, ReportStatus status);
    List<Report> findByReporter_IdOrderByCreatedAtDesc(UUID reporterId);
}
