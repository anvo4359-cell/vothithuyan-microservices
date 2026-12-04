package com.example.kitchenservice.dto;

import java.math.BigDecimal;
import java.util.List;

public record OrderCreatedEvent(
    String orderCode,
    Long branchId,
    String customerName,
    BigDecimal totalAmount,
    List<OrderItemEvent> items
) {
    public record OrderItemEvent(
        String productName,
        String size,
        String sugarLevel,
        String iceLevel,
        String toppings,
        Integer quantity
    ) {}
}
