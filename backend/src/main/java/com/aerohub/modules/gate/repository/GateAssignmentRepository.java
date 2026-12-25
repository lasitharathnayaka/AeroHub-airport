package com.aerohub.modules.gate.repository;

import com.aerohub.modules.gate.entity.GateAssignment;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GateAssignmentRepository extends JpaRepository<GateAssignment, Long> {
    List<GateAssignment> findAllByOrderByGateCodeAscStartHourAsc();
}
