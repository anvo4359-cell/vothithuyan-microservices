package com.example.orderservice.service;

import com.example.orderservice.entity.Cart;
import com.example.orderservice.entity.CartItem;
import com.example.orderservice.exception.ResourceNotFoundException;
import com.example.orderservice.repository.CartRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CartService {

    private final CartRepository cartRepository;

    public CartService(CartRepository cartRepository) {
        this.cartRepository = cartRepository;
    }

    public List<Cart> getAll() {
        return cartRepository.findAll();
    }

    public Cart getById(String id) {
        return cartRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giỏ hàng với ID: " + id));
    }

    public Cart getOrCreateCart(String sessionId) {
        return cartRepository.findBySessionId(sessionId)
                .orElseGet(() -> {
                    Cart newCart = new Cart(null, sessionId);
                    return cartRepository.save(newCart);
                });
    }

    public Cart addItem(String sessionId, CartItem item) {
        Cart cart = getOrCreateCart(sessionId);
        cart.addItem(item);
        cart.setUpdatedAt(LocalDateTime.now());
        return cartRepository.save(cart);
    }

    public void removeItem(String sessionId, String cartItemId) {
        Cart cart = getOrCreateCart(sessionId);
        cart.getItems().removeIf(it -> cartItemId.equals(it.getId()));
        cart.setUpdatedAt(LocalDateTime.now());
        cartRepository.save(cart);
    }

    public void clearCart(String sessionId) {
        Cart cart = getOrCreateCart(sessionId);
        cart.getItems().clear();
        cart.setUpdatedAt(LocalDateTime.now());
        cartRepository.save(cart);
    }

    public void deleteCart(String id) {
        Cart cart = getById(id);
        cartRepository.delete(cart);
    }
}
