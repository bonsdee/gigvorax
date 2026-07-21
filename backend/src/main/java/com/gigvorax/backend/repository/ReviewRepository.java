package com.gigvorax.backend.repository;

import com.gigvorax.backend.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByPerformerIdOrderByCreatedAtDesc(Long performerId);

    @Query("select avg(r.rating) from Review r where r.performer.id = :performerId")
    Double findAverageRatingForPerformer(@Param("performerId") Long performerId);

    long countByPerformerId(Long performerId);
}
