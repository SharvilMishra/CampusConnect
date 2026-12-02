package edu.campusconnect.config;

import edu.campusconnect.report.*;
import java.time.LocalDate;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;

@Configuration
public class DemoDataSeeder {
    private record Sample(String name, String category, String description, String location) {}

    @Bean
    @Order(1)
    @ConditionalOnProperty(name = "campusconnect.seed-demo-data", havingValue = "true")
    CommandLineRunner seedDemoReports(ReportRepository repository) {
        return args -> {
            if (repository.count() > 0) return;
            List<Sample> samples = List.of(
                    new Sample("Black umbrella", "Accessories", "Black folding umbrella with wooden handle", "Central Library"),
                    new Sample("Blue water bottle", "Water Bottles", "Blue steel bottle with initials", "Canteen"),
                    new Sample("Scientific calculator", "Electronics", "Casio scientific calculator in black case", "Physics Lab"),
                    new Sample("Brown leather wallet", "Accessories", "Brown wallet with student cards", "Main Auditorium"),
                    new Sample("Engineering drawing kit", "Books & Stationery", "Metal drawing compass and scale set", "Design Studio"),
                    new Sample("Red backpack", "Bags", "Red backpack with a small keychain", "Sports Ground"),
                    new Sample("Silver USB drive", "Electronics", "Silver 32 GB flash drive", "Computer Lab"),
                    new Sample("Blue student ID card", "ID Cards", "Blue campus identity card", "Cafeteria"),
                    new Sample("Black headphones", "Electronics", "Over ear headphones in black pouch", "Lecture Hall 2"),
                    new Sample("Green notebook", "Books & Stationery", "Green ruled notebook with handwritten notes", "Room 104"),
                    new Sample("Brass key ring", "Keys", "Three keys on a brass ring", "Parking Lot"),
                    new Sample("Grey hoodie", "Clothing", "Grey sweatshirt with campus logo", "Student Center"),
                    new Sample("White earbuds case", "Electronics", "White wireless earbuds charging case", "Library Entrance"),
                    new Sample("Striped scarf", "Clothing", "Blue and white striped scarf", "Bus Stop"),
                    new Sample("Sports wristwatch", "Accessories", "Digital wristwatch with black strap", "Gym"),
                    new Sample("Chemistry textbook", "Books & Stationery", "Organic chemistry textbook with a red cover", "Science Block"),
                    new Sample("Yellow lunch box", "Other", "Yellow insulated lunch container", "Canteen"),
                    new Sample("Black laptop sleeve", "Bags", "Padded laptop sleeve with zip pocket", "Computer Lab")
            );
            for (int i = 0; i < samples.size(); i++) {
                Sample sample = samples.get(i);
                LocalDate date = LocalDate.now().minusDays(i % 14);
                repository.save(new Report(ReportType.LOST, sample.name(), sample.category(), sample.description(), sample.location(), date, "student" + (i + 1) + "@example.edu"));
                String foundLocation = i % 3 == 0 ? sample.location() : List.of("Main Quad", "Student Center", "East Corridor").get(i % 3);
                repository.save(new Report(ReportType.FOUND, sample.name(), sample.category(), "Found " + sample.description(), foundLocation, date, "found-items@example.edu"));
            }
        };
    }
}
