package com.pbms.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/notrequired")
public class NotRequiredController {

    @GetMapping
    public Map<String, String> health() {
        return Map.of("status", "Not Required", "service", "PBMS");
    }

}
