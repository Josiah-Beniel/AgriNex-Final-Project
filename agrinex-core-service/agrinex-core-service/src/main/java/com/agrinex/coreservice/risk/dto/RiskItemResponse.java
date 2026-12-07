package com.agrinex.coreservice.risk.dto;

public record RiskItemResponse(String type, double score, double confidence, String description) {}
