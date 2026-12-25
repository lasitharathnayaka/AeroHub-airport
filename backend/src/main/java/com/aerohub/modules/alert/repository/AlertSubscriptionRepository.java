package com.aerohub.modules.alert.repository;

import com.aerohub.modules.alert.entity.AlertSubscription;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AlertSubscriptionRepository extends JpaRepository<AlertSubscription, Long> {
    Optional<AlertSubscription> findByUserEmailIgnoreCaseAndChannelTabIgnoreCase(String userEmail, String channelTab);
}
