package com.vulnpulse.watchlist;

import com.vulnpulse.security.UserPrincipal;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/watchlist")
@RequiredArgsConstructor
public class WatchlistController {
    private final WatchlistService service;

    @GetMapping
    public List<WatchItem> list(@AuthenticationPrincipal UserPrincipal principal) {
        return service.getWatchlist(principal);
    }

    @PostMapping
    public ResponseEntity<WatchItem> add(@AuthenticationPrincipal UserPrincipal principal,
                                         @Valid @RequestBody WatchItemRequest request) {
        return ResponseEntity.ok(service.addItem(principal, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal UserPrincipal principal,
                                       @PathVariable Long id) {
        service.delete(principal, id);
        return ResponseEntity.noContent().build();
    }
}
