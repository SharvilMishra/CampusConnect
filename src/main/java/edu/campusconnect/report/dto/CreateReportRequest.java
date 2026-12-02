package edu.campusconnect.report.dto;

import edu.campusconnect.report.ReportType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record CreateReportRequest(
        @NotNull ReportType reportType,
        @NotBlank @Size(max = 120) String itemName,
        @NotBlank @Size(max = 60) String category,
        @NotBlank @Size(max = 1500) String description,
        @NotBlank @Size(max = 120) String location,
        @NotNull @PastOrPresent LocalDate itemDate,
        @Size(max = 160) String contact
) {}
