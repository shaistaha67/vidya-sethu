package repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import entity.Role;

public interface RoleRepository extends JpaRepository<Role, Integer> {

    List<Role> findByStatusOrderByRoleIdAsc(Integer status);
}