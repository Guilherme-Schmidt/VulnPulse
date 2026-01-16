package com.vulnpulse.watchlist;

import com.vulnpulse.security.UserPrincipal;
import com.vulnpulse.user.User;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class WatchlistService {
    private final WatchItemRepository repository;

    public List<WatchItem> getWatchlist(UserPrincipal principal) {
        return repository.findAllByUserId(principal.getUser().getId());
    }

    public WatchItem addItem(UserPrincipal principal, WatchItemRequest request) {
        request.validate();
        User user = principal.getUser();
        WatchItem item = new WatchItem();
        item.setUser(user);
        item.setType(request.type());
        item.setVendor(request.vendor());
        item.setProduct(request.product());
        item.setEcosystem(request.ecosystem());
        item.setPackageName(request.packageName());
        return repository.save(item);
    }

    public void delete(UserPrincipal principal, Long id) {
        WatchItem item = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Watch item not found"));
        if (!item.getUser().getId().equals(principal.getUser().getId())) {
            throw new IllegalArgumentException("Not authorized");
        }
        repository.delete(item);
    }
}
