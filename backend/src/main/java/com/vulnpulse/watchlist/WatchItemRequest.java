package com.vulnpulse.watchlist;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record WatchItemRequest(
        @NotNull WatchType type,
        String vendor,
        String product,
        String ecosystem,
        String packageName
) {
    public void validate() {
        if (type == WatchType.CPE_PRODUCT) {
            if (isBlank(vendor) || isBlank(product)) {
                throw new IllegalArgumentException("Vendor and product are required for CPE_PRODUCT");
            }
        }
        if (type == WatchType.OSS_PACKAGE) {
            if (isBlank(ecosystem) || isBlank(packageName)) {
                throw new IllegalArgumentException("Ecosystem and package name are required for OSS_PACKAGE");
            }
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
