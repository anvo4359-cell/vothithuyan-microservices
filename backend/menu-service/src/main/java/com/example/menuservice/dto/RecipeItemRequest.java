package com.example.menuservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record RecipeItemRequest(
    @NotBlank(message = "Tên nguyên liệu không được để trống")
    @Size(max = 150, message = "Tên nguyên liệu tối đa 150 ký tự")
    String ingredientName,

    @NotNull(message = "Định lượng không được để trống")
    @Positive(message = "Định lượng phải lớn hơn 0")
    Double quantity,

    @NotBlank(message = "Đơn vị tính không được để trống")
    @Size(max = 50, message = "Đơn vị tính tối đa 50 ký tự")
    String unit,

    @Size(max = 255, message = "Ghi chú tối đa 255 ký tự")
    String notes,

    @NotNull(message = "Vui lòng chọn món trà sữa cho công thức")
    @Positive(message = "Mã món phải là số dương")
    Long productId
) {}
