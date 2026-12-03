package com.careeros;

import com.careeros.config.AppProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(AppProperties.class)
public class CareerOsApplication {

    public static void main(String[] args) {
        SpringApplication.run(CareerOsApplication.class, args);
    }
}
