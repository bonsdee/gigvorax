package com.gigvorax.backend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class BackendApplicationTests {

    @Test
    void contextLoads() {
        // Verifies the full Spring context (security, JPA, controllers)
        // wires up correctly against the in-memory H2 database.
    }
}
