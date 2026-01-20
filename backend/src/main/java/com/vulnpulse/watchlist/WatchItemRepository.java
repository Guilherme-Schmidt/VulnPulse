package com.vulnpulse.watchlist;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WatchItemRepository extends JpaRepository<WatchItem, Long> {
    List<WatchItem> findAllByUserId(Long userId);
}
