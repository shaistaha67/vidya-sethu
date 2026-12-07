package repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import entity.Upload;

@Repository
public interface UploadRepository extends JpaRepository<Upload, Integer> {

    // Get active uploads by category, newest uploads first
    List<Upload> findByCategoryIdAndStatusOrderByUploadedDateDesc(
            Integer categoryId, Integer status);

}