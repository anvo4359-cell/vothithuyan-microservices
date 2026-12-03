package com.example.menuservice.dto;

import java.math.BigDecimal;

public record ToppingResponse(
    Long id,
    String name,
    BigDecimal price,
    Boolean inStock
) {}
