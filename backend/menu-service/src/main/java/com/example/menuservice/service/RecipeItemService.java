package com.example.menuservice.service;

import com.example.menuservice.dto.RecipeItemRequest;
import com.example.menuservice.dto.RecipeItemResponse;
import com.example.menuservice.entity.Product;
import com.example.menuservice.entity.RecipeItem;
import com.example.menuservice.exception.ResourceNotFoundException;
import com.example.menuservice.repository.ProductRepository;
import com.example.menuservice.repository.RecipeItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class RecipeItemService {

    private final RecipeItemRepository recipeItemRepository;
    private final ProductRepository productRepository;

    public RecipeItemService(RecipeItemRepository recipeItemRepository, ProductRepository productRepository) {
        this.recipeItemRepository = recipeItemRepository;
        this.productRepository = productRepository;
    }

    private RecipeItemResponse toResponse(RecipeItem item) {
        return new RecipeItemResponse(
                item.getId(),
                item.getIngredientName(),
                item.getQuantity(),
                item.getUnit(),
                item.getNotes(),
                item.getProduct() != null ? item.getProduct().getId() : null,
                item.getProduct() != null ? item.getProduct().getName() : null
        );
    }

    public List<RecipeItemResponse> getAll() {
        return recipeItemRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<RecipeItemResponse> getByProductId(Long productId) {
        return recipeItemRepository.findByProductId(productId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public RecipeItemResponse getById(Long id) {
        RecipeItem item = recipeItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy công thức với ID: " + id));
        return toResponse(item);
    }

    @Transactional
    public RecipeItemResponse create(RecipeItemRequest request) {
        Product product = productRepository.findById(request.productId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy món với ID: " + request.productId()));

        RecipeItem item = new RecipeItem();
        item.setIngredientName(request.ingredientName().trim());
        item.setQuantity(request.quantity());
        item.setUnit(request.unit().trim());
        item.setNotes(request.notes());
        item.setProduct(product);

        return toResponse(recipeItemRepository.save(item));
    }

    @Transactional
    public RecipeItemResponse update(Long id, RecipeItemRequest request) {
        RecipeItem existing = recipeItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy công thức với ID: " + id));

        Product product = productRepository.findById(request.productId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy món với ID: " + request.productId()));

        existing.setIngredientName(request.ingredientName().trim());
        existing.setQuantity(request.quantity());
        existing.setUnit(request.unit().trim());
        existing.setNotes(request.notes());
        existing.setProduct(product);

        return toResponse(recipeItemRepository.save(existing));
    }

    @Transactional
    public void delete(Long id) {
        RecipeItem existing = recipeItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy công thức với ID: " + id));
        recipeItemRepository.delete(existing);
    }
}
