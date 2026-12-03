package edu.campusconnect.report;

import edu.campusconnect.matching.MatchingService;
import edu.campusconnect.auth.CurrentUser;
import edu.campusconnect.auth.AccountService;
import edu.campusconnect.report.dto.*;
import edu.campusconnect.search.ReportSearchService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
public class ReportController {
    private final ReportService reportService;
    private final MatchingService matchingService;
    private final ReportSearchService searchService;
    private final AccountService accountService;

    public ReportController(ReportService reportService, MatchingService matchingService, ReportSearchService searchService, AccountService accountService) {
        this.reportService = reportService;
        this.matchingService = matchingService;
        this.searchService = searchService;
        this.accountService = accountService;
    }

    @PostMapping
    public ResponseEntity<ReportResponse> create(@Valid @RequestBody CreateReportRequest request, Authentication authentication) {
        ReportResponse created = reportService.create(request, accountService.syncFirebaseUser(CurrentUser.requireJwt(authentication)).getId());
        return ResponseEntity.created(URI.create("/api/reports/" + created.id())).body(created);
    }

    @GetMapping
    public List<ReportResponse> browse(@RequestParam(required = false) String q,
                                       @RequestParam(required = false) ReportType type,
                                       @RequestParam(required = false) String category,
                                       @RequestParam(required = false) ReportStatus status) {
        return reportService.browse(q, type, category, status);
    }

    @GetMapping("/suggestions")
    public List<String> suggestions(@RequestParam String q, @RequestParam(defaultValue = "8") int limit) {
        return searchService.suggestions(q, Math.max(1, Math.min(limit, 20)));
    }

    @GetMapping("/mine")
    public List<ReportResponse> mine(Authentication authentication) {
        return reportService.mine(accountService.syncFirebaseUser(CurrentUser.requireJwt(authentication)).getId());
    }

    @GetMapping("/{id}")
    public ReportResponse get(@PathVariable UUID id) { return reportService.get(id); }

    @GetMapping("/{id}/matches")
    public List<MatchResponse> matches(@PathVariable UUID id, @RequestParam(defaultValue = "10") int limit) {
        return matchingService.findMatches(id, limit);
    }

    @PatchMapping("/{id}/status")
    public ReportResponse updateStatus(@PathVariable UUID id, @Valid @RequestBody UpdateStatusRequest request, Authentication authentication) {
        var userId = accountService.syncFirebaseUser(CurrentUser.requireJwt(authentication)).getId();
        return reportService.updateStatus(id, request, userId);
    }
}
