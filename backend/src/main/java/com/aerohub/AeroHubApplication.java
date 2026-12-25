package com.aerohub;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

// TODO: Enable JPA auditing (@EnableJpaAuditing) and scheduling/async support as modules are implemented
@SpringBootApplication
public class AeroHubApplication {

    public static void main(String[] args) {
        SpringApplication.run(AeroHubApplication.class, args);
    }
}
