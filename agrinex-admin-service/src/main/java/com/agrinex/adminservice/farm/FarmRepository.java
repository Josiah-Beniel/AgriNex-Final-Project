package com.agrinex.adminservice.farm;

import org.springframework.data.repository.CrudRepository;

import java.util.List;

public interface FarmRepository extends CrudRepository<Farm, Long> {

    List<Farm> findAllByOrderByIdAsc();
}