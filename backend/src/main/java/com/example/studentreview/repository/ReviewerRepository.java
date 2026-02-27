package com.example.studentreview.repository;

import com.example.studentreview.domain.Reviewer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ReviewerRepository extends JpaRepository<Reviewer, Long> {

    Optional<Reviewer> findByUsernameAndPassword(String username, String password);

    Optional<Reviewer> findByUsername(String username);
}

