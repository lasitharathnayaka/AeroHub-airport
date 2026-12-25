package com.aerohub.common;

import org.springframework.stereotype.Component;

@Component
public class AuditListener {
    // Reserved for JPA entity lifecycle callbacks; operational audit events are recorded via AdminService.recordAudit
}
