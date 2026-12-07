
package entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "uploads")
public class Upload {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "upload_id")
    private Integer uploadId;

    @Column(name = "user_id", nullable = false)
    private Integer userId;

    @Column(name = "category_id", nullable = false)
    private Integer categoryId;

    @Column(name = "uploaded_file_url", nullable = false)
    private String uploadedFileUrl;

    @Column(name = "file_name", nullable = false)
    private String fileName;

    @Column(name = "opportunity_name")
    private String opportunityName;

    @Column(name = "website_name")
    private String websiteName;

    @Column(name = "company_name")
    private String companyName;
    
 // NEW FIELDS
    @Column(name = "qualification")
    private String qualification = "ALL";

    @Column(name = "gender_eligibility")
    private String genderEligibility = "ALL";

    @Column(name = "status", nullable = false)
    private Integer status = 1;

    @Column(name = "created_by", nullable = false)
    private Integer createdBy;

    @Column(name = "uploaded_date", insertable = false, updatable = false)
    private LocalDateTime uploadedDate;

    public Integer getUploadId() {
        return uploadId;
    }

    public void setUploadId(Integer uploadId) {
        this.uploadId = uploadId;
    }

    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
    }

    public Integer getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Integer categoryId) {
        this.categoryId = categoryId;
    }

    public String getUploadedFileUrl() {
        return uploadedFileUrl;
    }

    public void setUploadedFileUrl(String uploadedFileUrl) {
        this.uploadedFileUrl = uploadedFileUrl;
    }

    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    public String getOpportunityName() {
        return opportunityName;
    }

    public void setOpportunityName(String opportunityName) {
        this.opportunityName = opportunityName;
    }

    public String getWebsiteName() {
        return websiteName;
    }

    public void setWebsiteName(String websiteName) {
        this.websiteName = websiteName;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public Integer getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(Integer createdBy) {
        this.createdBy = createdBy;
    }

    public LocalDateTime getUploadedDate() {
        return uploadedDate;
    }
    
 // Qualification Getter and Setter
    public String getQualification() {
        return qualification;
    }

    public void setQualification(String qualification) {
        this.qualification = qualification;
    }

    // Gender Eligibility Getter and Setter
    public String getGenderEligibility() {
        return genderEligibility;
    }

    public void setGenderEligibility(String genderEligibility) {
        this.genderEligibility = genderEligibility;
    }
}
