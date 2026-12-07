package com.agrinex.coreservice.twin;

import org.springframework.data.repository.CrudRepository;

import java.util.List;
import java.util.Optional;

public interface TwinSimulationRepository
        extends CrudRepository<TwinSimulation, Long> {

    /*
     * Latest 10 simulations for a farm.
     */
    List<TwinSimulation> findTop10ByFarmIdOrderByCreatedAtDesc(
            Long farmId
    );

    /*
     * All saved scenarios for a farm.
     */
    List<TwinSimulation> findByFarmIdOrderByCreatedAtDesc(
            Long farmId
    );

    /*
     * Find one scenario belonging to a specific farm.
     * This is important for security: a farmer must not be
     * able to access another farmer's scenario by ID.
     */
    Optional<TwinSimulation> findByIdAndFarmId(
            Long id,
            Long farmId
    );

    /*
     * Delete a scenario only when it belongs to the farm.
     */
    long deleteByIdAndFarmId(
            Long id,
            Long farmId
    );
}