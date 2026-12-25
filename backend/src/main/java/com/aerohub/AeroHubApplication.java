package com.aerohub;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class AeroHubApplication {

    public static void main(String[] args) {
        SpringApplication.run(AeroHubApplication.class, args);
    }
}
