package com.shopsphere.backend.service;

import com.shopsphere.backend.dto.CartItemResponse;
import com.shopsphere.backend.entity.CartItem;
import com.shopsphere.backend.entity.Product;
import com.shopsphere.backend.entity.User;
import com.shopsphere.backend.repository.CartItemRepository;
import com.shopsphere.backend.repository.ProductRepository;
import com.shopsphere.backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CartService {

    private final CartItemRepository cartRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartService(CartItemRepository cartRepository,
            ProductRepository productRepository,
            UserRepository userRepository) {
        this.cartRepository = cartRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    public List<CartItemResponse> getCart(Long userId) {
        return cartRepository.findByUser_Id(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public CartItemResponse addToCart(
            Long userId, Long productId, Integer quantity) {

        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException(
                    "Quantity must be greater than zero.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "User not found."));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Product not found."));

        if (product.getStockQuantity() < quantity) {
            throw new IllegalArgumentException(
                    "Insufficient product stock.");
        }

        CartItem item = cartRepository
                .findByUser_IdAndProduct_Id(userId, productId)
                .orElseGet(() -> {
                    CartItem newItem = new CartItem();
                    newItem.setUser(user);
                    newItem.setProduct(product);
                    newItem.setQuantity(0);
                    return newItem;
                });

        int newQuantity = item.getQuantity() + quantity;

        if (newQuantity > product.getStockQuantity()) {
            throw new IllegalArgumentException(
                    "Requested quantity exceeds available stock.");
        }

        item.setQuantity(newQuantity);

        return toResponse(cartRepository.save(item));
    }

    @Transactional
    public CartItemResponse updateQuantity(
            Long userId, Long productId, Integer quantity) {

        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException(
                    "Quantity must be greater than zero.");
        }

        CartItem item = cartRepository
                .findByUser_IdAndProduct_Id(userId, productId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Cart item not found."));

        if (quantity > item.getProduct().getStockQuantity()) {
            throw new IllegalArgumentException(
                    "Requested quantity exceeds available stock.");
        }

        item.setQuantity(quantity);

        return toResponse(cartRepository.save(item));
    }

    @Transactional
    public void removeFromCart(Long userId, Long productId) {
        CartItem item = cartRepository
                .findByUser_IdAndProduct_Id(userId, productId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Cart item not found."));

        cartRepository.delete(item);
    }

    private CartItemResponse toResponse(CartItem item) {
        Product product = item.getProduct();

        BigDecimal subtotal = product.getPrice()
                .multiply(BigDecimal.valueOf(item.getQuantity()));

        return new CartItemResponse(
                item.getId(),
                product.getId(),
                product.getName(),
                product.getImageUrl(),
                product.getPrice(),
                item.getQuantity(),
                subtotal
        );
    }
}