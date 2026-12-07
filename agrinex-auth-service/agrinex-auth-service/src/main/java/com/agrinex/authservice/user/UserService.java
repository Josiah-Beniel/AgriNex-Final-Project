package com.agrinex.authservice.user;

import com.agrinex.authservice.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public User getById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
    }

    public User getByEmail(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }

    public User save(User user) {
        return userRepository.save(user);
    }

    /** Admin user management — list every account (roles: ADMIN, OFFICER, FARMER). */
    public List<User> listAll() {
        List<User> users = new ArrayList<>();
        userRepository.findAll().forEach(users::add);
        return users;
    }

    public User updateRole(Long id, UserRole role) {
        User user = getById(id);
        user.setRole(role);
        user.setUpdatedAt(Instant.now());
        return userRepository.save(user);
    }

    public User setEnabled(Long id, boolean enabled) {
        User user = getById(id);
        user.setEnabled(enabled);
        user.setUpdatedAt(Instant.now());
        return userRepository.save(user);
    }
}
