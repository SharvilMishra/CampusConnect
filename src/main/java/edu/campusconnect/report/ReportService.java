package edu.campusconnect.report;

import edu.campusconnect.report.dto.CreateReportRequest;
import edu.campusconnect.report.dto.ReportResponse;
import edu.campusconnect.report.dto.UpdateStatusRequest;
import edu.campusconnect.search.ReportSearchIndex;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReportService {
    private final ReportRepository repository;
    private final ReportSearchIndex searchIndex;

    public ReportService(ReportRepository repository, ReportSearchIndex searchIndex) {
        this.repository = repository;
        this.searchIndex = searchIndex;
    }

    @Transactional
    public ReportResponse create(CreateReportRequest request) {
        Report report = new Report(request.reportType(), request.itemName(), request.category(),
                request.description(), request.location(), request.itemDate(), request.contact());
        Report saved = repository.save(report);
        searchIndex.add(saved);
        return ReportResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<ReportResponse> browse(String query, ReportType type, String category, ReportStatus status) {
        String term = normalize(query);
        String wantedCategory = normalize(category);
        ReportStatus wantedStatus = status == null ? ReportStatus.ACTIVE : status;
        return searchIndex.all().stream()
                .filter(report -> report.getStatus() == wantedStatus)
                .filter(report -> type == null || report.getReportType() == type)
                .filter(report -> wantedCategory.isEmpty() || normalize(report.getCategory()).equals(wantedCategory))
                .filter(report -> term.isEmpty() || matches(report, term))
                .sorted(Comparator.comparing(Report::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .map(ReportResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ReportResponse get(UUID id) { return ReportResponse.from(find(id)); }

    @Transactional
    public ReportResponse updateStatus(UUID id, UpdateStatusRequest request) {
        Report report = find(id);
        if (report.getStatus() == request.status()) return ReportResponse.from(report);
        if (report.getStatus() == ReportStatus.RESOLVED || request.status() != ReportStatus.RESOLVED) {
            throw new InvalidStatusTransitionException("Only ACTIVE reports can be changed to RESOLVED");
        }
        report.resolve();
        return ReportResponse.from(repository.save(report));
    }

    Report find(UUID id) { return repository.findById(id).orElseThrow(() -> new ReportNotFoundException(id)); }

    private boolean matches(Report report, String term) {
        return normalize(report.getItemName()).contains(term)
                || normalize(report.getCategory()).contains(term)
                || normalize(report.getDescription()).contains(term)
                || normalize(report.getLocation()).contains(term);
    }

    static String normalize(String value) { return value == null ? "" : value.toLowerCase(Locale.ROOT).trim().replaceAll("\\s+", " "); }
}
