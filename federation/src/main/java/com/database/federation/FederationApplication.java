package com.database.federation;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class FederationApplication {

	public static void main(String[] args) {
		SpringApplication.run(FederationApplication.class, args);
	}

}
