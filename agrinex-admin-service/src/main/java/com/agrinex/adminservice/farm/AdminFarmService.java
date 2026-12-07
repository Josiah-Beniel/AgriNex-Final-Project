package com.agrinex.adminservice.farm;

import com.agrinex.adminservice.user.User;
import com.agrinex.adminservice.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminFarmService {

    private final FarmRepository farmRepository;
    private final UserRepository userRepository;

    public List<AdminFarmRecord> listAll() {

        return farmRepository.findAllByOrderByIdAsc()
                .stream()
                .map(this::toRecord)
                .toList();
    }

    private AdminFarmRecord toRecord(Farm farm) {

        User farmer = userRepository.findById(farm.getUserId())
                .orElse(null);

        String farmerName =
                farmer != null && farmer.getFullName() != null
                        ? farmer.getFullName()
                        : "Unknown farmer";

        String phone =
                farmer != null
                        ? farmer.getPhone()
                        : null;

        return new AdminFarmRecord(
                farm,
                farmerName,
                phone
        );
    }

    public record AdminFarmRecord(
            Farm farm,
            String farmerName,
            String phone
    ) {
    }
}