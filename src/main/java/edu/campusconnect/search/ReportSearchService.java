package edu.campusconnect.search;

import edu.campusconnect.report.Report;
import edu.campusconnect.report.ReportStatus;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

@Service
public class ReportSearchService {
    private final ReportSearchIndex index;
    public ReportSearchService(ReportSearchIndex index) { this.index = index; }

    public List<String> suggestions(String prefix, int limit) {
        List<String> indexedNames = index.suggest(prefix, Integer.MAX_VALUE);
        Set<String> activeNames = index.all().stream()
                .filter(report -> report.getStatus() == ReportStatus.ACTIVE)
                .map(Report::getItemName)
                .map(name -> name.toLowerCase(Locale.ROOT))
                .collect(Collectors.toSet());
        return indexedNames.stream()
                .filter(name -> activeNames.contains(name.toLowerCase(Locale.ROOT)))
                .distinct().limit(limit).toList();
    }
}
