package com.shopsphere.backend.controller;

import com.shopsphere.backend.dto.OrderResponse;
import com.shopsphere.backend.service.OrderService;
import com.shopsphere.backend.service.UserService;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://127.0.0.1:5500")
public class OrderController {

    private final OrderService orderService;
    private final UserService userService;

    public OrderController(OrderService orderService,
            UserService userService) {
        this.orderService = orderService;
        this.userService = userService;
    }

    @PostMapping
    public OrderResponse placeOrder(Authentication authentication) {
        Long userId = userService
                .getUserByEmail(authentication.getName()).getId();

        return orderService.placeOrder(userId);
    }

    @GetMapping
    public List<OrderResponse> getOrderHistory(
            Authentication authentication) {

        Long userId = userService
                .getUserByEmail(authentication.getName()).getId();

        return orderService.getOrderHistory(userId);
    }

    @GetMapping("/{orderId}")
    public OrderResponse getOrder(
            Authentication authentication,
            @PathVariable Long orderId) {

        Long userId = userService
                .getUserByEmail(authentication.getName()).getId();

        return orderService.getOrder(orderId, userId);
    }
}