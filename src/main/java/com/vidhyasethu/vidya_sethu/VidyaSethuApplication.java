
package com.vidhyasethu.vidya_sethu;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.persistence.autoconfigure.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = {
        "com.vidhyasethu.vidya_sethu",
        "config",
        "controller",
        "service"
})
@EntityScan(basePackages = "entity")
@EnableJpaRepositories(basePackages = "repository")
public class VidyaSethuApplication {

    public static void main(String[] args) {
        SpringApplication.run(VidyaSethuApplication.class, args);
    }
}
