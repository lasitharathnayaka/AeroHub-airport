package com.aerohub.modules.admin.repository;

import com.aerohub.modules.admin.entity.AuditLog;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findTop100ByOrderByIdDesc();
}
