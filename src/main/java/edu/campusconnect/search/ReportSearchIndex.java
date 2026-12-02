package edu.campusconnect.search;

import edu.campusconnect.report.Report;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

/** In-memory HashMap (ID -> report) plus a Trie used by browse and autocomplete services. */
@Component
public class ReportSearchIndex {
    private final Map<UUID, Report> reportsById = new ConcurrentHashMap<>();
    private final Trie itemNameTrie = new Trie();

    public void rebuild(Collection<Report> reports) {
        reportsById.clear();
        for (Report report : reports) add(report);
    }

    public void add(Report report) {
        reportsById.put(report.getId(), report);
        itemNameTrie.add(report.getItemName());
    }

    public List<Report> all() { return List.copyOf(reportsById.values()); }

    public List<String> suggest(String prefix, int limit) { return itemNameTrie.suggest(prefix, limit); }
}
