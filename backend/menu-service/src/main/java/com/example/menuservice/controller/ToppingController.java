package com.example.menuservice.controller;

import com.example.menuservice.dto.ToppingRequest;
import com.example.menuservice.dto.ToppingResponse;
import com.example.menuservice.service.ToppingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/toppings")
public class ToppingController {

    private final ToppingService toppingService;

    public ToppingController(ToppingService toppingService) {
        this.toppingService = toppingService;
    }

    @GetMapping
    public List<ToppingResponse> getAll(@RequestParam(required = false) Boolean inStockOnly) {
        if (Boolean.TRUE.equals(inStockOnly)) {
            return toppingService.getInStockToppings();
        }
        return toppingService.getAll();
    }

    @GetMapping("/{id}")
    public ToppingResponse getById(@PathVariable Long id) {
        return toppingService.getById(id);
    }

    @PostMapping
    public ResponseEntity<ToppingResponse> create(@Valid @RequestBody ToppingRequest request) {
        ToppingResponse created = toppingService.create(request);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ToppingResponse> update(@PathVariable Long id, @Valid @RequestBody ToppingRequest request) {
        ToppingResponse updated = toppingService.update(id, request);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        toppingService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
