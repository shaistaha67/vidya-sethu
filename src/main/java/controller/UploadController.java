
package controller;

import java.io.IOException;
import java.security.Principal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import entity.Upload;
import repository.UploadRepository;
import service.UploadService;

@RestController
@RequestMapping("/api/uploads")
public class UploadController {

    private final UploadService uploadService;
    private final UploadRepository uploadRepository;

    public UploadController(
            UploadService uploadService,
            UploadRepository uploadRepository) {

        this.uploadService = uploadService;
        this.uploadRepository = uploadRepository;
    }

    // ==========================================
    // SCHOLARSHIP UPLOAD
    // ==========================================

    @PostMapping("/scholarship")
    public ResponseEntity<?> uploadScholarship(
            @RequestParam("file") MultipartFile file,
            @RequestParam("scholarshipName") String scholarshipName,
            @RequestParam("websiteName") String websiteName,
            @RequestParam("qualification") String qualification,
            @RequestParam("genderEligibility") String genderEligibility,
            Principal principal) {

        try {

            if (file == null || file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of(
                        "success", false,
                        "message", "Please select a scholarship notification file"
                ));
            }

            if (scholarshipName == null || scholarshipName.isBlank()
                    || websiteName == null || websiteName.isBlank()) {

                return ResponseEntity.badRequest().body(Map.of(
                        "success", false,
                        "message", "Please enter scholarship name and website URL"
                ));
            }

            if (!isValidFile(file)) {
                return ResponseEntity.badRequest().body(Map.of(
                        "success", false,
                        "message", "Only PDF, DOC and DOCX files are allowed"
                ));
            }

            Upload upload = uploadService.uploadScholarship(
                    file,
                    scholarshipName.trim(),
                    websiteName.trim(),
                    qualification,
                    genderEligibility,
                    principal.getName()
            );

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Scholarship uploaded successfully",
                    "uploadId", upload.getUploadId()
            ));

        } catch (IOException exception) {

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "success", false,
                            "message", "Scholarship file upload failed"
                    ));

        } catch (RuntimeException exception) {

            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", exception.getMessage()
            ));
        }
    }

    // ==========================================
    // INTERNSHIP UPLOAD
    // ==========================================


@PostMapping("/internship")
public ResponseEntity<?> uploadInternship(
        @RequestParam("file") MultipartFile file,
        @RequestParam("internshipName") String internshipName,
        @RequestParam("companyName") String companyName,
        @RequestParam("websiteName") String websiteName,
        @RequestParam("qualification") String qualification,
        @RequestParam("genderEligibility") String genderEligibility,
        Principal principal) {

    try {

        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Please select an internship notification file"
            ));
        }

        if (internshipName == null || internshipName.isBlank()
                || companyName == null || companyName.isBlank()
                || websiteName == null || websiteName.isBlank()) {

            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Please fill in all details"
            ));
        }

        if (!isValidFile(file)) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Only PDF, DOC and DOCX files are allowed"
            ));
        }

        Upload upload = uploadService.uploadInternship(
                file,
                internshipName.trim(),
                companyName.trim(),
                websiteName.trim(),
                qualification,
                genderEligibility,
                principal.getName()
        );

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Internship uploaded successfully",
                "uploadId", upload.getUploadId()
        ));

    } catch (IOException exception) {

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                        "success", false,
                        "message", "Internship file upload failed"
                ));

    } catch (RuntimeException exception) {

        return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", exception.getMessage()
        ));
    }
}


    // ==========================================
    // STUDENT SCHOLARSHIP VIEW API
    // ==========================================

    @GetMapping("/scholarships")
    public ResponseEntity<?> getScholarships() {

        List<Upload> scholarships =
                uploadRepository.findByCategoryIdAndStatusOrderByUploadedDateDesc(1, 1);

        List<Map<String, Object>> response = scholarships.stream()
                .map(scholarship -> {

                    Map<String, Object> item = new LinkedHashMap<>();

                    item.put("uploadId", scholarship.getUploadId());
                    item.put("scholarshipName", scholarship.getFileName());
                    item.put("fileUrl", "/" + scholarship.getUploadedFileUrl());
                    item.put("websiteUrl", scholarship.getWebsiteName());
                    item.put("qualification", scholarship.getQualification());
                    item.put("genderEligibility", scholarship.getGenderEligibility());
                    item.put("uploadedDate", scholarship.getUploadedDate());

                    return item;
                })
                .toList();

        return ResponseEntity.ok(Map.of(
                "success", true,
                "count", response.size(),
                "scholarships", response
        ));
    }


 // ==========================================
 // INTERNSHIP VIEW API
 // ==========================================

 @GetMapping("/internships")
 public ResponseEntity<?> getInternships() {

     List<Upload> internships =
             uploadRepository.findByCategoryIdAndStatusOrderByUploadedDateDesc(2, 1);

     List<Map<String, Object>> response = internships.stream()
             .map(internship -> {

                 Map<String, Object> item = new LinkedHashMap<>();

                 item.put("uploadId", internship.getUploadId());
                 item.put("internshipName", internship.getOpportunityName());
                 item.put("companyName", internship.getCompanyName());
                 item.put("fileName", internship.getFileName());
                 item.put("fileUrl", "/" + internship.getUploadedFileUrl());
                 item.put("websiteUrl", internship.getWebsiteName());

                 // Internship eligibility details
                 item.put("qualification", internship.getQualification());
                 item.put("genderEligibility", internship.getGenderEligibility());

                 item.put("uploadedDate", internship.getUploadedDate());

                 return item;
             })
             .toList();

     return ResponseEntity.ok(Map.of(
             "success", true,
             "count", response.size(),
             "internships", response
     ));
 }


    // ==========================================
    // UPDATE SCHOLARSHIP API
    // ==========================================

    @PutMapping("/scholarship/{uploadId}")
    public ResponseEntity<?> updateScholarship(
            @PathVariable Integer uploadId,
            @RequestParam("scholarshipName") String scholarshipName,
            @RequestParam("websiteName") String websiteName,
            @RequestParam("qualification") String qualification,
            @RequestParam("genderEligibility") String genderEligibility,
            @RequestParam(value = "file", required = false) MultipartFile file,
            Principal principal) {

        try {

            if (scholarshipName == null || scholarshipName.isBlank()
                    || websiteName == null || websiteName.isBlank()) {

                return ResponseEntity.badRequest().body(Map.of(
                        "success", false,
                        "message", "Scholarship name and website are required"
                ));
            }

            if (file != null && !file.isEmpty() && !isValidFile(file)) {
                return ResponseEntity.badRequest().body(Map.of(
                        "success", false,
                        "message", "Only PDF, DOC and DOCX files are allowed"
                ));
            }

            Upload upload = uploadService.updateScholarship(
                    uploadId,
                    file,
                    scholarshipName.trim(),
                    websiteName.trim(),
                    qualification,
                    genderEligibility,
                    principal.getName()
            );

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Scholarship updated successfully",
                    "uploadId", upload.getUploadId()
            ));

        } catch (IOException exception) {

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "success", false,
                            "message", "Scholarship update failed"
                    ));

        } catch (RuntimeException exception) {

            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", exception.getMessage()
            ));
        }
    }


 // ==========================================
 // UPDATE INTERNSHIP API
 // ==========================================

 @PutMapping("/internship/{uploadId}")
 public ResponseEntity<?> updateInternship(
         @PathVariable Integer uploadId,
         @RequestParam("internshipName") String internshipName,
         @RequestParam("companyName") String companyName,
         @RequestParam("websiteName") String websiteName,
         @RequestParam("qualification") String qualification,
         @RequestParam("genderEligibility") String genderEligibility,
         @RequestParam(value = "file", required = false) MultipartFile file,
         Principal principal) {

     try {

         if (internshipName == null || internshipName.isBlank()
                 || companyName == null || companyName.isBlank()
                 || websiteName == null || websiteName.isBlank()) {

             return ResponseEntity.badRequest().body(Map.of(
                     "success", false,
                     "message", "Internship name, company name and website are required"
             ));
         }

         if (file != null && !file.isEmpty() && !isValidFile(file)) {
             return ResponseEntity.badRequest().body(Map.of(
                     "success", false,
                     "message", "Only PDF, DOC and DOCX files are allowed"
             ));
         }

         Upload upload = uploadService.updateInternship(
                 uploadId,
                 file,
                 internshipName.trim(),
                 companyName.trim(),
                 websiteName.trim(),
                 qualification,
                 genderEligibility,
                 principal.getName()
         );

         return ResponseEntity.ok(Map.of(
                 "success", true,
                 "message", "Internship updated successfully",
                 "uploadId", upload.getUploadId()
         ));

     } catch (IOException exception) {

         return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                 .body(Map.of(
                         "success", false,
                         "message", "Internship update failed"
                 ));

     } catch (RuntimeException exception) {

         return ResponseEntity.badRequest().body(Map.of(
                 "success", false,
                 "message", exception.getMessage()
         ));
     }
 }


    // ==========================================
    // DELETE SCHOLARSHIP API
    // ==========================================

    @DeleteMapping("/scholarship/{uploadId}")
    public ResponseEntity<?> deleteScholarship(
            @PathVariable Integer uploadId,
            Principal principal) {

        try {

            uploadService.deleteScholarship(
                    uploadId,
                    principal.getName()
            );

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Scholarship deleted successfully"
            ));

        } catch (IOException exception) {

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "success", false,
                            "message", "Scholarship file deletion failed"
                    ));

        } catch (RuntimeException exception) {

            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", exception.getMessage()
            ));
        }
    }

    // ==========================================
    // DELETE INTERNSHIP API
    // ==========================================

    @DeleteMapping("/internship/{uploadId}")
    public ResponseEntity<?> deleteInternship(
            @PathVariable Integer uploadId,
            Principal principal) {

        try {

            uploadService.deleteInternship(
                    uploadId,
                    principal.getName()
            );

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Internship deleted successfully"
            ));

        } catch (IOException exception) {

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "success", false,
                            "message", "Internship file deletion failed"
                    ));

        } catch (RuntimeException exception) {

            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", exception.getMessage()
            ));
        }
    }

    // ==========================================
    // FILE VALIDATION
    // ==========================================

    private boolean isValidFile(MultipartFile file) {

        String fileName = file.getOriginalFilename();

        return fileName != null &&
                fileName.matches("(?i)^.+\\.(pdf|doc|docx)$");
    }
}
