package com.example.orderservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
    String id,
    String orderCode,
    String customerName,
    String customerPhone,
    String deliveryAddress,
    Long branchId,
    BigDecimal totalAmount,
    String status,
    String paymentMethod,
    LocalDateTime createdAt,
    List<OrderItemResponse> items
) {}
