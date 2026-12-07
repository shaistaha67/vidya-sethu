package com.vidhyasethu.vidya_sethu.config;

import java.nio.file.Paths;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class FileResourceConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {

        // Get the uploads folder from the project working directory
        String uploadLocation = Paths.get("uploads")
                .toAbsolutePath()
                .normalize()
                .toUri()
                .toString();

        // Ensure the resource location ends with /
        if (!uploadLocation.endsWith("/")) {
            uploadLocation += "/";
        }

        // Make uploaded files accessible through /uploads/**
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(uploadLocation);
    }
}