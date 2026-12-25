package com.aerohub.modules.alert.repository;

import com.aerohub.modules.alert.entity.Alert;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AlertRepository extends JpaRepository<Alert, Long> {
    List<Alert> findTop50ByOrderByIdDesc();
}
