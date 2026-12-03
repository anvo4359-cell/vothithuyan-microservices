package com.example.menuservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record ToppingRequest(
    @NotBlank(message = "Tên topping không được để trống")
    @Size(max = 100, message = "Tên topping tối đa 100 ký tự")
    String name,

    @NotNull(message = "Giá topping không được để trống")
    @PositiveOrZero(message = "Giá topping phải lớn hơn hoặc bằng 0")
    BigDecimal price,

    Boolean inStock
) {}
