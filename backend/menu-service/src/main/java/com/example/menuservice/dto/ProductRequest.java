package com.example.menuservice.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record ProductRequest(
    @NotBlank(message = "Tên sản phẩm không được để trống")
    @Size(max = 200, message = "Tên sản phẩm tối đa 200 ký tự")
    String name,

    @Size(max = 500, message = "Mô tả tối đa 500 ký tự")
    String description,

    @NotNull(message = "Giá không được để trống")
    @Positive(message = "Giá phải lớn hơn 0")
    BigDecimal price,

    String imageUrl,

    Long categoryId,

    Boolean active
) {}
