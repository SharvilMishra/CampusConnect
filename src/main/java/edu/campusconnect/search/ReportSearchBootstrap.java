package edu.campusconnect.search;

import edu.campusconnect.report.ReportRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(2)
public class ReportSearchBootstrap implements ApplicationRunner {
    private final ReportRepository repository;
    private final ReportSearchIndex index;
    public ReportSearchBootstrap(ReportRepository repository, ReportSearchIndex index) {
        this.repository = repository;
        this.index = index;
    }
    @Override public void run(ApplicationArguments args) { index.rebuild(repository.findAll()); }
}
