package com.hust.se.bluemoon.repository;

import com.hust.se.bluemoon.entity.SystemConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SystemConfigRepository extends JpaRepository<SystemConfig, String> {
    List<SystemConfig> findAllByOrderByConfigKeyAsc();
}