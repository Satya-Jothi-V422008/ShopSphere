package com.shopsphere.backend.service;

import com.shopsphere.backend.dto.AddressRequest;
import com.shopsphere.backend.dto.AddressResponse;
import com.shopsphere.backend.entity.Address;
import com.shopsphere.backend.entity.User;
import com.shopsphere.backend.repository.AddressRepository;
import com.shopsphere.backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AddressService {

    private final AddressRepository addressRepository;
    private final UserRepository userRepository;

    public AddressService(AddressRepository addressRepository,
            UserRepository userRepository) {
        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
    }

    public List<AddressResponse> getAddresses(Long userId) {
        return addressRepository.findByUser_Id(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public AddressResponse addAddress(
            Long userId, AddressRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "User not found."));

        if (request.isDefaultAddress()) {
            clearDefaultAddress(userId);
        }

        Address address = new Address();
        address.setUser(user);
        copyFields(request, address);

        return toResponse(addressRepository.save(address));
    }

    @Transactional
    public AddressResponse updateAddress(
            Long userId, Long addressId, AddressRequest request) {

        Address address = addressRepository
                .findByIdAndUser_Id(addressId, userId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Address not found."));

        if (request.isDefaultAddress()) {
            clearDefaultAddress(userId);
        }

        copyFields(request, address);

        return toResponse(addressRepository.save(address));
    }

    @Transactional
    public void deleteAddress(Long userId, Long addressId) {
        Address address = addressRepository
                .findByIdAndUser_Id(addressId, userId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Address not found."));

        addressRepository.delete(address);
    }

    private void clearDefaultAddress(Long userId) {
        List<Address> addresses =
                addressRepository.findByUser_Id(userId);

        for (Address address : addresses) {
            address.setDefaultAddress(false);
        }

        addressRepository.saveAll(addresses);
    }

    private void copyFields(AddressRequest request, Address address) {
        address.setFullName(request.getFullName());
        address.setPhone(request.getPhone());
        address.setAddressLine1(request.getAddressLine1());
        address.setAddressLine2(request.getAddressLine2());
        address.setCity(request.getCity());
        address.setState(request.getState());
        address.setPostalCode(request.getPostalCode());
        address.setCountry(request.getCountry());
        address.setDefaultAddress(request.isDefaultAddress());
    }

    private AddressResponse toResponse(Address address) {
        return new AddressResponse(
                address.getId(),
                address.getFullName(),
                address.getPhone(),
                address.getAddressLine1(),
                address.getAddressLine2(),
                address.getCity(),
                address.getState(),
                address.getPostalCode(),
                address.getCountry(),
                address.isDefaultAddress()
        );
    }
}