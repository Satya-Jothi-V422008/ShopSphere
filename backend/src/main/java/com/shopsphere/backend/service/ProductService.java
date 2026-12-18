
package com.shopsphere.backend.service;

import com.shopsphere.backend.entity.Product;
import com.shopsphere.backend.repository.ProductRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    // Get all products
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    // Get product by ID
    public Product getProductById(Long id) {
        return productRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException(
                "Product not found with ID: " + id
            ));
    }

    // Search products by name
    public List<Product> searchProducts(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return getAllProducts();
        }

        return productRepository
            .findByNameContainingIgnoreCase(keyword.trim());
    }

    // Filter products by category
    public List<Product> getProductsByCategory(String category) {
        return productRepository
            .findByCategoryIgnoreCase(category);
    }

    // Add a product
    @Transactional
    public Product addProduct(Product product) {
        validateProduct(product);
        return productRepository.save(product);
    }

    // Update an existing product
    @Transactional
    public Product updateProduct(Long id, Product updatedProduct) {

        Product existingProduct = getProductById(id);

        validateProduct(updatedProduct);

        existingProduct.setName(updatedProduct.getName());
        existingProduct.setDescription(updatedProduct.getDescription());
        existingProduct.setPrice(updatedProduct.getPrice());
        existingProduct.setStockQuantity(updatedProduct.getStockQuantity());
        existingProduct.setImageUrl(updatedProduct.getImageUrl());
        existingProduct.setCategory(updatedProduct.getCategory());

        return productRepository.save(existingProduct);
    }

    // Delete a product
    @Transactional
    public void deleteProduct(Long id) {
        Product product = getProductById(id);
        productRepository.delete(product);
    }

    // Validate product information
    private void validateProduct(Product product) {

        if (product.getName() == null ||
            product.getName().isBlank()) {
            throw new IllegalArgumentException(
                "Product name is required."
            );
        }

        if (product.getPrice() == null ||
            product.getPrice().signum() <= 0) {
            throw new IllegalArgumentException(
                "Product price must be greater than zero."
            );
        }

        if (product.getStockQuantity() == null ||
            product.getStockQuantity() < 0) {
            throw new IllegalArgumentException(
                "Stock quantity cannot be negative."
            );
        }

        if (product.getCategory() == null ||
            product.getCategory().isBlank()) {
            throw new IllegalArgumentException(
                "Product category is required."
            );
        }
    }
}
