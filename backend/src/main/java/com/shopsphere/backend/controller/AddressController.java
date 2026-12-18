package com.shopsphere.backend.controller;

import com.shopsphere.backend.dto.AddressRequest;
import com.shopsphere.backend.dto.AddressResponse;
import com.shopsphere.backend.service.AddressService;
import com.shopsphere.backend.service.UserService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/addresses")
@CrossOrigin(origins = "http://127.0.0.1:5500")
public class AddressController {

    private final AddressService addressService;
    private final UserService userService;

    public AddressController(AddressService addressService,
            UserService userService) {
        this.addressService = addressService;
        this.userService = userService;
    }

    @GetMapping
    public List<AddressResponse> getAddresses(
            Authentication authentication) {

        Long userId = userService
                .getUserByEmail(authentication.getName()).getId();

        return addressService.getAddresses(userId);
    }

    @PostMapping
    public ResponseEntity<AddressResponse> addAddress(
            Authentication authentication,
            @Valid @RequestBody AddressRequest request) {

        Long userId = userService
                .getUserByEmail(authentication.getName()).getId();

        AddressResponse response =
                addressService.addAddress(userId, request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(response);
    }

    @PutMapping("/{addressId}")
    public AddressResponse updateAddress(
            Authentication authentication,
            @PathVariable Long addressId,
            @Valid @RequestBody AddressRequest request) {

        Long userId = userService
                .getUserByEmail(authentication.getName()).getId();

        return addressService.updateAddress(
                userId, addressId, request);
    }

    @DeleteMapping("/{addressId}")
    public ResponseEntity<Void> deleteAddress(
            Authentication authentication,
            @PathVariable Long addressId) {

        Long userId = userService
                .getUserByEmail(authentication.getName()).getId();

        addressService.deleteAddress(userId, addressId);

        return ResponseEntity.noContent().build();
    }
}