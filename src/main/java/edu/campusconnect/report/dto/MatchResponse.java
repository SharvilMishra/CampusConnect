package edu.campusconnect.report.dto;

public record MatchResponse(ReportResponse report, int score, String explanation) {}
