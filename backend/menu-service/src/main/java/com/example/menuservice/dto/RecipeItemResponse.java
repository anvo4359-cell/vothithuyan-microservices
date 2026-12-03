package com.example.menuservice.dto;

public record RecipeItemResponse(
    Long id,
    String ingredientName,
    Double quantity,
    String unit,
    String notes,
    Long productId,
    String productName
) {}
