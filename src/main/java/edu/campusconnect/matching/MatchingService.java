package edu.campusconnect.matching;

import edu.campusconnect.report.*;
import edu.campusconnect.report.dto.MatchResponse;
import edu.campusconnect.report.dto.ReportResponse;
import java.text.Normalizer;
import java.util.*;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MatchingService {
    private static final Pattern WORDS = Pattern.compile("[^\\p{Alnum}]+");
    private static final int MAX_LIMIT = 50;
    private final ReportRepository repository;

    public MatchingService(ReportRepository repository) { this.repository = repository; }

    @Transactional(readOnly = true)
    public List<MatchResponse> findMatches(UUID lostReportId, int requestedLimit) {
        Report lost = repository.findById(lostReportId).orElseThrow(() -> new ReportNotFoundException(lostReportId));
        if (lost.getReportType() != ReportType.LOST) throw new IllegalArgumentException("Matches can only be requested for a LOST report");
        int limit = Math.max(1, Math.min(requestedLimit, MAX_LIMIT));

        Comparator<MatchResponse> bestFirst = Comparator.comparingInt(MatchResponse::score).reversed()
                .thenComparing(match -> match.report().itemName(), String.CASE_INSENSITIVE_ORDER)
                .thenComparing(match -> match.report().id());
        Comparator<MatchResponse> worstFirst = Comparator.comparingInt(MatchResponse::score)
                .thenComparing((MatchResponse match) -> match.report().itemName(), String.CASE_INSENSITIVE_ORDER.reversed())
                .thenComparing((MatchResponse match) -> match.report().id(), Comparator.reverseOrder());
        PriorityQueue<MatchResponse> topMatches = new PriorityQueue<>(worstFirst);

        for (Report candidate : repository.findByReportTypeAndStatusOrderByCreatedAtDesc(ReportType.FOUND, ReportStatus.ACTIVE)) {
            int score = score(lost, candidate);
            if (score == 0) continue;
            MatchResponse match = new MatchResponse(ReportResponse.from(candidate), score, explanation(lost, candidate));
            if (topMatches.size() < limit) topMatches.add(match);
            else if (worstFirst.compare(match, topMatches.peek()) > 0) {
                topMatches.poll();
                topMatches.add(match);
            }
        }
        return topMatches.stream().sorted(bestFirst).toList();
    }

    int score(Report lost, Report found) {
        int total = 0;
        if (normalize(lost.getCategory()).equals(normalize(found.getCategory()))) total += 30;
        total += overlapScore(tokens(lost.getItemName()), tokens(found.getItemName()), 30);
        if (normalize(lost.getLocation()).equals(normalize(found.getLocation()))) total += 20;
        total += overlapScore(tokens(lost.getDescription()), tokens(found.getDescription()), 20);
        return Math.min(total, 100);
    }

    private String explanation(Report lost, Report found) {
        List<String> reasons = new ArrayList<>();
        if (normalize(lost.getCategory()).equals(normalize(found.getCategory()))) reasons.add("same category (+30)");
        int nameScore = overlapScore(tokens(lost.getItemName()), tokens(found.getItemName()), 30);
        if (nameScore > 0) reasons.add("similar item name (+" + nameScore + ")");
        if (normalize(lost.getLocation()).equals(normalize(found.getLocation()))) reasons.add("same location (+20)");
        int descriptionScore = overlapScore(tokens(lost.getDescription()), tokens(found.getDescription()), 20);
        if (descriptionScore > 0) reasons.add("description keyword overlap (+" + descriptionScore + ")");
        return String.join(", ", reasons);
    }

    private int overlapScore(Set<String> left, Set<String> right, int maximum) {
        if (left.isEmpty() || right.isEmpty()) return 0;
        Set<String> intersection = new HashSet<>(left);
        intersection.retainAll(right);
        Set<String> union = new HashSet<>(left);
        union.addAll(right);
        return (int) Math.round((double) maximum * intersection.size() / union.size());
    }

    private Set<String> tokens(String value) {
        String normalized = Normalizer.normalize(value == null ? "" : value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "").toLowerCase(Locale.ROOT);
        Set<String> tokens = new HashSet<>();
        for (String token : WORDS.split(normalized)) if (token.length() > 1) tokens.add(token);
        return tokens;
    }

    private String normalize(String value) { return value == null ? "" : value.trim().toLowerCase(Locale.ROOT).replaceAll("\\s+", " "); }
}
