package com.agrinex.coreservice.farm;

import org.springframework.data.repository.CrudRepository;

import java.util.List;
import java.util.Optional;

public interface FarmRepository extends CrudRepository<Farm, Long> {
    List<Farm> findByUserId(Long userId);
    Optional<Farm> findFirstByUserId(Long userId);
    List<Farm> findByDistrictIgnoreCase(String district);
}
