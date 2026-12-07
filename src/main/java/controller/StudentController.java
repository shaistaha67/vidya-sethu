package controller;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import entity.Student;
import repository.StudentRepository;
import service.UserService;

@RestController
@RequestMapping("/api/student")
public class StudentController {

    private final StudentRepository studentRepository;
    private final UserService userService;

    public StudentController(
            StudentRepository studentRepository,
            UserService userService) {

        this.studentRepository = studentRepository;
        this.userService = userService;
    }

    // Get logged-in student's profile
    @GetMapping("/profile")
    public ResponseEntity<?> getStudentProfile(
            Authentication authentication) {

        try {

            Student student = getLoggedInStudent(authentication);

            if (student == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of(
                                "success", false,
                                "message", "Student profile not found"
                        ));
            }

            return ResponseEntity.ok(Map.ofEntries(
                    Map.entry("success", true),
                    Map.entry("studentId", student.getStudentId()),
                    Map.entry("userId", student.getUserId()),
                    Map.entry("firstName", student.getFirstName()),
                    Map.entry("lastName", student.getLastName()),
                    Map.entry("dob", student.getDob().toString()),
                    Map.entry("gender", student.getGender()),
                    Map.entry("contact", student.getContact()),
                    Map.entry("highestQualification",
                            student.getHighestQualification()),
                    Map.entry("percentage", student.getPercentage()),
                    Map.entry("aadharNumber",
                            student.getAadharNumber() == null
                                    ? "" : student.getAadharNumber())
            ));

        } catch (SecurityException exception) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of(
                            "success", false,
                            "message", exception.getMessage()
                    ));

        } catch (Exception exception) {

            exception.printStackTrace();

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "success", false,
                            "message", "Unable to fetch student profile"
                    ));
        }
    }

    // Update logged-in student's profile
    @PutMapping("/profile")
    public ResponseEntity<?> updateStudentProfile(
            Authentication authentication,
            @RequestBody StudentProfileRequest request) {

        try {

            Student student = getLoggedInStudent(authentication);

            if (student == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of(
                                "success", false,
                                "message", "Student profile not found"
                        ));
            }

            // Validate input
            if (request.firstName() == null ||
                    request.firstName().isBlank() ||
                    request.lastName() == null ||
                    request.lastName().isBlank() ||
                    request.dob() == null ||
                    request.gender() == null ||
                    request.gender().isBlank() ||
                    request.contact() == null ||
                    request.contact().isBlank() ||
                    request.highestQualification() == null ||
                    request.highestQualification().isBlank() ||
                    request.percentage() == null) {

                return ResponseEntity.badRequest()
                        .body(Map.of(
                                "success", false,
                                "message", "Please fill all required fields"
                        ));
            }

            if (request.dob().isAfter(LocalDate.now())) {
                return ResponseEntity.badRequest()
                        .body(Map.of(
                                "success", false,
                                "message", "Date of birth cannot be in the future"
                        ));
            }

            if (request.percentage().compareTo(BigDecimal.ZERO) < 0 ||
                    request.percentage().compareTo(
                            new BigDecimal("100")) > 0) {

                return ResponseEntity.badRequest()
                        .body(Map.of(
                                "success", false,
                                "message", "Percentage must be between 0 and 100"
                        ));
            }

            // Update editable fields only
            student.setFirstName(request.firstName().trim());
            student.setLastName(request.lastName().trim());
            student.setDob(request.dob());
            student.setGender(request.gender().trim());
            student.setContact(request.contact().trim());
            student.setHighestQualification(
                    request.highestQualification().trim());
            student.setPercentage(request.percentage());

            // Aadhaar, studentId, userId and createdBy remain unchanged

            studentRepository.save(student);

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Profile updated successfully"
            ));

        } catch (SecurityException exception) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of(
                            "success", false,
                            "message", exception.getMessage()
                    ));

        } catch (Exception exception) {

            exception.printStackTrace();

            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "success", false,
                            "message", "Unable to update student profile"
                    ));
        }
    }

    // Identify the currently logged-in student
    private Student getLoggedInStudent(
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {
            throw new SecurityException("Please login first");
        }

        UserService.LoginResult user =
                userService.getUserBasicDetails(authentication.getName());

        if (user == null || user.getRoleId() != 2) {
            throw new SecurityException("Student access only");
        }

        return studentRepository.findByUserId(user.getUserId())
                .orElse(null);
    }

    // Request body for updating student profile
    public record StudentProfileRequest(
            String firstName,
            String lastName,
            LocalDate dob,
            String gender,
            String contact,
            String highestQualification,
            BigDecimal percentage
    ) {}
}