package com.example.menuservice.controller;

import com.example.menuservice.dto.RecipeItemRequest;
import com.example.menuservice.dto.RecipeItemResponse;
import com.example.menuservice.service.RecipeItemService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recipes")
public class RecipeItemController {

    private final RecipeItemService recipeItemService;

    public RecipeItemController(RecipeItemService recipeItemService) {
        this.recipeItemService = recipeItemService;
    }

    @GetMapping
    public List<RecipeItemResponse> getAll(@RequestParam(required = false) Long productId) {
        if (productId != null) {
            return recipeItemService.getByProductId(productId);
        }
        return recipeItemService.getAll();
    }

    @GetMapping("/{id}")
    public RecipeItemResponse getById(@PathVariable Long id) {
        return recipeItemService.getById(id);
    }

    @PostMapping
    public ResponseEntity<RecipeItemResponse> create(@Valid @RequestBody RecipeItemRequest request) {
        RecipeItemResponse created = recipeItemService.create(request);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<RecipeItemResponse> update(@PathVariable Long id, @Valid @RequestBody RecipeItemRequest request) {
        RecipeItemResponse updated = recipeItemService.update(id, request);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        recipeItemService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
