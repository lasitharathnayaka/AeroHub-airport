package com.aerohub.modules.gate.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "gates")
public class Gate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 16)
    private String code;

    @Column(nullable = false, length = 32)
    private String concourse;

    @Column(nullable = false, length = 32)
    private String status = "AVAILABLE";

    public Gate() {}

    public Long getId() { return id; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getConcourse() { return concourse; }
    public void setConcourse(String concourse) { this.concourse = concourse; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
