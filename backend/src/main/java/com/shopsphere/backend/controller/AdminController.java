package com.shopsphere.backend.controller;

import com.shopsphere.backend.entity.Order;
import com.shopsphere.backend.repository.OrderRepository;
import com.shopsphere.backend.repository.UserRepository;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@CrossOrigin(origins = "http://127.0.0.1:5500")
public class AdminController {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    public AdminController(
            OrderRepository orderRepository,
            UserRepository userRepository) {

        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/orders")
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    @PutMapping("/orders/{orderId}/status")
    public Order updateOrderStatus(
            @PathVariable Long orderId,
            @RequestParam String status) {

        List<String> allowedStatuses = List.of(
                "PLACED", "PROCESSING", "SHIPPED",
                "DELIVERED", "CANCELLED"
        );

        if (!allowedStatuses.contains(status.toUpperCase())) {
            throw new IllegalArgumentException(
                    "Invalid order status.");
        }

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Order not found."));

        order.setStatus(status.toUpperCase());

        return orderRepository.save(order);
    }

    @GetMapping("/customers/count")
    public Map<String, Long> getCustomerCount() {
        long count = userRepository.countByRole("CUSTOMER");

        return Map.of("count", count);
    }
}