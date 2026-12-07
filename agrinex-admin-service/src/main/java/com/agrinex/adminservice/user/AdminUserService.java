package com.agrinex.adminservice.user;

import com.agrinex.adminservice.common.exception.ResourceNotFoundException;
import com.agrinex.adminservice.common.exception.BadRequestException;
import com.agrinex.adminservice.user.dto.CreateUserRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminUserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public List<User> listAll() {
        List<User> users = new ArrayList<>();
        userRepository.findAll().forEach(users::add);
        return users;
    }

    public User getById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found: " + id));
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

    public User createUser(CreateUserRequest request) {

        if (userRepository.findByEmailIgnoreCase(request.email()).isPresent()) {
            throw new BadRequestException("A user with this email already exists.");
        }

        User user = User.builder()
                .fullName(request.fullName())
                .email(request.email())
                .phone(request.phone())
                .passwordHash(passwordEncoder.encode(request.password()))
                .role(request.role())
                .preferredLanguage(
                        request.preferredLanguage() == null
                                ? "en"
                                : request.preferredLanguage()
                )
                .emailVerified(false)
                .enabled(true)
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();

        return userRepository.save(user);
    }

    public void deleteUser(Long id) {

        User user = getById(id);

        userRepository.delete(user);
    }
}