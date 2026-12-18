package com.shopsphere.backend.controller;

import com.shopsphere.backend.dto.CartItemResponse;
import com.shopsphere.backend.dto.CartRequest;
import com.shopsphere.backend.service.CartService;
import com.shopsphere.backend.service.UserService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "http://127.0.0.1:5500")
public class CartController {

    private final CartService cartService;
    private final UserService userService;

    public CartController(CartService cartService,
            UserService userService) {
        this.cartService = cartService;
        this.userService = userService;
    }

    @GetMapping
    public List<CartItemResponse> getCart(
            Authentication authentication) {

        Long userId = getUserId(authentication);
        return cartService.getCart(userId);
    }

    @PostMapping
    public CartItemResponse addToCart(
            Authentication authentication,
            @Valid @RequestBody CartRequest request) {

        Long userId = getUserId(authentication);

        return cartService.addToCart(
                userId,
                request.getProductId(),
                request.getQuantity()
        );
    }

    @PutMapping("/{productId}")
    public CartItemResponse updateQuantity(
            Authentication authentication,
            @PathVariable Long productId,
            @Valid @RequestBody CartRequest request) {

        Long userId = getUserId(authentication);

        return cartService.updateQuantity(
                userId,
                productId,
                request.getQuantity()
        );
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<Void> removeFromCart(
            Authentication authentication,
            @PathVariable Long productId) {

        Long userId = getUserId(authentication);

        cartService.removeFromCart(userId, productId);

        return ResponseEntity.noContent().build();
    }

    private Long getUserId(Authentication authentication) {
        return userService
                .getUserByEmail(authentication.getName())
                .getId();
    }
}