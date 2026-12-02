package edu.campusconnect.report.dto;

import edu.campusconnect.report.ReportStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateStatusRequest(@NotNull ReportStatus status) {}
