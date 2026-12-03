package com.example.menuservice.service;

import com.example.menuservice.dto.ToppingRequest;
import com.example.menuservice.dto.ToppingResponse;
import com.example.menuservice.entity.Topping;
import com.example.menuservice.exception.ResourceNotFoundException;
import com.example.menuservice.repository.ToppingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ToppingService {

    private final ToppingRepository toppingRepository;

    public ToppingService(ToppingRepository toppingRepository) {
        this.toppingRepository = toppingRepository;
    }

    private ToppingResponse toResponse(Topping topping) {
        return new ToppingResponse(
                topping.getId(),
                topping.getName(),
                topping.getPrice(),
                topping.getInStock()
        );
    }

    public List<ToppingResponse> getAll() {
        return toppingRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<ToppingResponse> getInStockToppings() {
        return toppingRepository.findByInStockTrue()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public ToppingResponse getById(Long id) {
        Topping topping = toppingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy topping với ID: " + id));
        return toResponse(topping);
    }

    @Transactional
    public ToppingResponse create(ToppingRequest request) {
        Topping topping = new Topping();
        topping.setName(request.name().trim());
        topping.setPrice(request.price());
        topping.setInStock(request.inStock() != null ? request.inStock() : true);
        return toResponse(toppingRepository.save(topping));
    }

    @Transactional
    public ToppingResponse update(Long id, ToppingRequest request) {
        Topping existing = toppingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy topping với ID: " + id));
        existing.setName(request.name().trim());
        existing.setPrice(request.price());
        if (request.inStock() != null) {
            existing.setInStock(request.inStock());
        }
        return toResponse(toppingRepository.save(existing));
    }

    @Transactional
    public void delete(Long id) {
        Topping existing = toppingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy topping với ID: " + id));
        toppingRepository.delete(existing);
    }
}
