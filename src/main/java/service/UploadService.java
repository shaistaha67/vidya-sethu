
package service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import entity.Upload;
import entity.User;
import repository.UploadRepository;
import repository.UserRepository;

@Service
public class UploadService {

    private final UploadRepository uploadRepository;
    private final UserRepository userRepository;

    private static final Set<String> QUALIFICATIONS = Set.of(
            "ALL", "10TH", "12TH", "DIPLOMA", "UG", "PG"
    );

    private static final Set<String> GENDER_OPTIONS = Set.of(
            "ALL", "MALE", "FEMALE", "OTHERS"
    );

    public UploadService(
            UploadRepository uploadRepository,
            UserRepository userRepository) {

        this.uploadRepository = uploadRepository;
        this.userRepository = userRepository;
    }

    // ==========================================
    // SCHOLARSHIP UPLOAD
    // ==========================================

    public Upload uploadScholarship(
            MultipartFile file,
            String scholarshipName,
            String websiteName,
            String qualification,
            String genderEligibility,
            String adminEmail) throws IOException {

        User admin = getAdmin(adminEmail);

        String validQualification =
                validateQualification(qualification);

        String validGender =
                validateGender(genderEligibility);

        if (scholarshipName == null || scholarshipName.isBlank()
                || websiteName == null || websiteName.isBlank()) {

            throw new RuntimeException(
                    "Scholarship name and website are required");
        }

        return saveUpload(
                file,
                scholarshipName.trim(),
                null,
                websiteName.trim(),
                1,
                validQualification,
                validGender,
                admin
        );
    }


 // ==========================================
 // INTERNSHIP UPLOAD
 // ==========================================

 public Upload uploadInternship(
         MultipartFile file,
         String internshipName,
         String companyName,
         String websiteName,
         String qualification,
         String genderEligibility,
         String adminEmail) throws IOException {

     User admin = getAdmin(adminEmail);

     String validQualification =
             validateQualification(qualification);

     String validGender =
             validateGender(genderEligibility);

     if (internshipName == null || internshipName.isBlank()
             || companyName == null || companyName.isBlank()
             || websiteName == null || websiteName.isBlank()) {

         throw new RuntimeException(
                 "Internship name, company name and website are required");
     }

     return saveUpload(
             file,
             internshipName.trim(),
             companyName.trim(),
             websiteName.trim(),
             2,
             validQualification,
             validGender,
             admin
     );
 }


    // ==========================================
    // VERIFY ADMIN
    // ==========================================

    private User getAdmin(String adminEmail) {

        User admin = userRepository
                .findByEmailIgnoreCase(adminEmail)
                .orElseThrow(() ->
                        new RuntimeException("Admin user not found"));

        if (admin.getRoleId() == null ||
                admin.getRoleId() != 1) {

            throw new RuntimeException(
                    "Only admin can manage files");
        }

        return admin;
    }

    // ==========================================
    // VALIDATE QUALIFICATION
    // ==========================================

    private String validateQualification(String qualification) {

        if (qualification == null || qualification.isBlank()) {
            throw new RuntimeException(
                    "Please select a qualification");
        }

        String value = qualification.trim().toUpperCase(Locale.ROOT);

        if (!QUALIFICATIONS.contains(value)) {
            throw new RuntimeException(
                    "Invalid qualification. Select ALL, 10TH, 12TH, DIPLOMA, UG or PG");
        }

        return value;
    }

    // ==========================================
    // VALIDATE GENDER
    // ==========================================

    private String validateGender(String genderEligibility) {

        if (genderEligibility == null ||
                genderEligibility.isBlank()) {

            throw new RuntimeException(
                    "Please select gender eligibility");
        }

        String value =
                genderEligibility.trim().toUpperCase(Locale.ROOT);

        if (!GENDER_OPTIONS.contains(value)) {
            throw new RuntimeException(
            		"Invalid gender eligibility. Select ALL, MALE, FEMALE or OTHERS");
        }

        return value;
    }


 // ==========================================
 // SAVE FILE AND DATABASE DETAILS
 // ==========================================

 private Upload saveUpload(
         MultipartFile file,
         String opportunityName,
         String companyName,
         String websiteName,
         int categoryId,
         String qualification,
         String genderEligibility,
         User admin) throws IOException {

     validateFile(file);

     String folderName = categoryId == 1
             ? "scholarships"
             : "internships";

     Path uploadPath = Paths.get("uploads", folderName);

     Files.createDirectories(uploadPath);

     String originalFileName = file.getOriginalFilename();

     String extension = originalFileName.substring(
             originalFileName.lastIndexOf("."));

     String uniqueFileName = UUID.randomUUID() + extension;

     Path filePath = uploadPath.resolve(uniqueFileName);

     Files.copy(file.getInputStream(), filePath);

     try {

         Upload upload = new Upload();

         upload.setUserId(admin.getUserId());
         upload.setCategoryId(categoryId);

         upload.setUploadedFileUrl(
                 "uploads/" + folderName + "/" + uniqueFileName);

         // Scholarship: file_name stores scholarship name.
         // Internship: file_name stores original document name.
         if (categoryId == 1) {
             upload.setFileName(opportunityName);
         } else {
             upload.setFileName(originalFileName);
         }

         upload.setOpportunityName(opportunityName);
         upload.setCompanyName(companyName);
         upload.setWebsiteName(websiteName);

         // Save eligibility for both scholarships and internships.
         upload.setQualification(qualification);
         upload.setGenderEligibility(genderEligibility);

         upload.setStatus(1);
         upload.setCreatedBy(admin.getUserId());

         return uploadRepository.save(upload);

     } catch (RuntimeException exception) {

         Files.deleteIfExists(filePath);
         throw exception;
     }
 }


    // ==========================================
    // UPDATE SCHOLARSHIP
    // ==========================================

    public Upload updateScholarship(
            Integer uploadId,
            MultipartFile file,
            String scholarshipName,
            String websiteName,
            String qualification,
            String genderEligibility,
            String adminEmail) throws IOException {

        getAdmin(adminEmail);

        Upload upload = uploadRepository.findById(uploadId)
                .orElseThrow(() ->
                        new RuntimeException("Scholarship not found"));

        if (upload.getCategoryId() == null ||
                upload.getCategoryId() != 1 ||
                upload.getStatus() == null ||
                upload.getStatus() != 1) {

            throw new RuntimeException(
                    "Active scholarship not found");
        }

        if (scholarshipName == null || scholarshipName.isBlank()
                || websiteName == null || websiteName.isBlank()) {

            throw new RuntimeException(
                    "Scholarship name and website are required");
        }

        String validQualification =
                validateQualification(qualification);

        String validGender =
                validateGender(genderEligibility);

        upload.setFileName(scholarshipName.trim());
        upload.setOpportunityName(scholarshipName.trim());
        upload.setWebsiteName(websiteName.trim());

        upload.setQualification(validQualification);
        upload.setGenderEligibility(validGender);

        // Replace document only if a new file is provided.
        if (file != null && !file.isEmpty()) {

            validateFile(file);

            Path uploadPath = Paths.get("uploads", "scholarships");

            Files.createDirectories(uploadPath);

            String originalFileName = file.getOriginalFilename();

            String extension = originalFileName.substring(
                    originalFileName.lastIndexOf("."));

            String uniqueFileName = UUID.randomUUID() + extension;

            Path newFilePath = uploadPath.resolve(uniqueFileName);

            Files.copy(file.getInputStream(), newFilePath);

            String oldFileUrl = upload.getUploadedFileUrl();

            upload.setUploadedFileUrl(
                    "uploads/scholarships/" + uniqueFileName);

            try {

                Upload updatedUpload = uploadRepository.save(upload);

                deleteStoredFile(oldFileUrl);

                return updatedUpload;

            } catch (RuntimeException exception) {

                Files.deleteIfExists(newFilePath);
                throw exception;
            }
        }

        return uploadRepository.save(upload);
    }


 // ==========================================
 // UPDATE INTERNSHIP
 // ==========================================

 public Upload updateInternship(
         Integer uploadId,
         MultipartFile file,
         String internshipName,
         String companyName,
         String websiteName,
         String qualification,
         String genderEligibility,
         String adminEmail) throws IOException {

     getAdmin(adminEmail);

     Upload upload = uploadRepository.findById(uploadId)
             .orElseThrow(() ->
                     new RuntimeException("Internship not found"));

     if (upload.getCategoryId() == null ||
             upload.getCategoryId() != 2 ||
             upload.getStatus() == null ||
             upload.getStatus() != 1) {

         throw new RuntimeException(
                 "Active internship not found");
     }

     if (internshipName == null || internshipName.isBlank()
             || companyName == null || companyName.isBlank()
             || websiteName == null || websiteName.isBlank()) {

         throw new RuntimeException(
                 "Internship name, company name and website are required");
     }

     // Validate eligibility details
     String validQualification =
             validateQualification(qualification);

     String validGender =
             validateGender(genderEligibility);

     // Update internship details
     upload.setOpportunityName(internshipName.trim());
     upload.setCompanyName(companyName.trim());
     upload.setWebsiteName(websiteName.trim());

     upload.setQualification(validQualification);
     upload.setGenderEligibility(validGender);

     // Replace document only if a new file is provided
     if (file != null && !file.isEmpty()) {

         validateFile(file);

         String originalFileName = file.getOriginalFilename();

         Path uploadPath = Paths.get("uploads", "internships");

         Files.createDirectories(uploadPath);

         String extension = originalFileName.substring(
                 originalFileName.lastIndexOf("."));

         String uniqueFileName = UUID.randomUUID() + extension;

         Path newFilePath = uploadPath.resolve(uniqueFileName);

         Files.copy(file.getInputStream(), newFilePath);

         String oldFileUrl = upload.getUploadedFileUrl();

         upload.setFileName(originalFileName);

         upload.setUploadedFileUrl(
                 "uploads/internships/" + uniqueFileName);

         try {

             Upload updatedUpload = uploadRepository.save(upload);

             deleteStoredFile(oldFileUrl);

             return updatedUpload;

         } catch (RuntimeException exception) {

             Files.deleteIfExists(newFilePath);
             throw exception;
         }
     }

     return uploadRepository.save(upload);
 }


    // ==========================================
    // DELETE SCHOLARSHIP (SOFT DELETE)
    // ==========================================

    public void deleteScholarship(
            Integer uploadId,
            String adminEmail) throws IOException {

        getAdmin(adminEmail);

        Upload upload = uploadRepository.findById(uploadId)
                .orElseThrow(() ->
                        new RuntimeException("Scholarship not found"));

        if (upload.getCategoryId() == null ||
                upload.getCategoryId() != 1 ||
                upload.getStatus() == null ||
                upload.getStatus() != 1) {

            throw new RuntimeException(
                    "Active scholarship not found");
        }

        upload.setStatus(0);

        uploadRepository.save(upload);

        deleteStoredFile(upload.getUploadedFileUrl());
    }

    // ==========================================
    // DELETE INTERNSHIP (SOFT DELETE)
    // ==========================================

    public void deleteInternship(
            Integer uploadId,
            String adminEmail) throws IOException {

        getAdmin(adminEmail);

        Upload upload = uploadRepository.findById(uploadId)
                .orElseThrow(() ->
                        new RuntimeException("Internship not found"));

        if (upload.getCategoryId() == null ||
                upload.getCategoryId() != 2 ||
                upload.getStatus() == null ||
                upload.getStatus() != 1) {

            throw new RuntimeException(
                    "Active internship not found");
        }

        upload.setStatus(0);

        uploadRepository.save(upload);

        deleteStoredFile(upload.getUploadedFileUrl());
    }

    // ==========================================
    // FILE VALIDATION
    // ==========================================

    private void validateFile(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new RuntimeException(
                    "Please select a document");
        }

        String originalFileName = file.getOriginalFilename();

        if (originalFileName == null ||
                !originalFileName.matches(
                        "(?i)^.+\\.(pdf|doc|docx)$")) {

            throw new RuntimeException(
                    "Only PDF, DOC and DOCX files are allowed");
        }
    }

    // ==========================================
    // DELETE STORED FILE
    // ==========================================

    private void deleteStoredFile(String fileUrl) throws IOException {

        if (fileUrl == null || fileUrl.isBlank()) {
            return;
        }

        Path uploadRoot = Paths.get("uploads")
                .toAbsolutePath()
                .normalize();

        Path filePath = Paths.get(fileUrl)
                .toAbsolutePath()
                .normalize();

        // Ensure the file belongs to our uploads directory.
        if (filePath.startsWith(uploadRoot)) {
            Files.deleteIfExists(filePath);
        }
    }
}
