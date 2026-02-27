package com.example.studentreview.repository;

import com.example.studentreview.domain.Rubric;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RubricRepository extends JpaRepository<Rubric, Long> {
}

