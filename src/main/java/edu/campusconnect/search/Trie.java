package edu.campusconnect.search;

import java.util.*;

/** Prefix index for item-name suggestions. Names and prefixes are case-insensitive. */
public class Trie {
    private static final class Node {
        final Map<Character, Node> children = new HashMap<>();
        final Set<String> names = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
    }
    private final Node root = new Node();

    public synchronized void add(String value) {
        String normalized = normalize(value);
        if (normalized.isBlank()) return;
        Node node = root;
        for (char character : normalized.toCharArray()) {
            node = node.children.computeIfAbsent(character, ignored -> new Node());
            node.names.add(value.trim());
        }
    }

    public synchronized List<String> suggest(String prefix, int limit) {
        if (prefix == null || prefix.isBlank() || limit < 1) return List.of();
        Node node = root;
        for (char character : normalize(prefix).toCharArray()) {
            node = node.children.get(character);
            if (node == null) return List.of();
        }
        return node.names.stream().limit(limit).toList();
    }

    private String normalize(String value) {
        return value.toLowerCase(Locale.ROOT).trim().replaceAll("\\s+", " ");
    }
}
