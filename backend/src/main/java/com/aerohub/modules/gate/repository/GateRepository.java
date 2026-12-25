package com.aerohub.modules.gate.repository;

import com.aerohub.modules.gate.entity.Gate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GateRepository extends JpaRepository<Gate, Long> {
    List<Gate> findAllByOrderByCodeAsc();
}
