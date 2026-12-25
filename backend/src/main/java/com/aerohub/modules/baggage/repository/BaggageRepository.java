package com.aerohub.modules.baggage.repository;

import com.aerohub.modules.baggage.entity.Baggage;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BaggageRepository extends JpaRepository<Baggage, Long> {
    Optional<Baggage> findByTagNumberIgnoreCase(String tagNumber);
    Optional<Baggage> findFirstByPnrIgnoreCase(String pnr);
    List<Baggage> findByPnrInOrderByIdDesc(List<String> pnrs);
}
