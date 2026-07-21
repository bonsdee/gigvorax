package com.gigvorax.backend.repository;

import com.gigvorax.backend.entity.PerformerProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PerformerProfileRepository extends JpaRepository<PerformerProfile, Long> {
    Optional<PerformerProfile> findByUserId(Long userId);
    List<PerformerProfile> findByCategoryIgnoreCase(String category);
    List<PerformerProfile> findByLocationContainingIgnoreCase(String location);
    List<PerformerProfile> findTop10ByOrderByProfileViewsDesc();
}
