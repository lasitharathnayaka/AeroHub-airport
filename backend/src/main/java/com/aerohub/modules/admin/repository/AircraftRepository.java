package com.aerohub.modules.admin.repository;

import com.aerohub.modules.admin.entity.Aircraft;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AircraftRepository extends JpaRepository<Aircraft, Long> {
    List<Aircraft> findAllByOrderByIdDesc();
    boolean existsByRegistrationIgnoreCase(String registration);
}
