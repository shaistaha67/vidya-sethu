
package service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import dto.StudentRegistrationRequest;
import entity.User;
import entity.Role;
import entity.Student;
import repository.UserRepository;
import repository.RoleRepository;
import repository.StudentRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            StudentRepository studentRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // STUDENT REGISTRATION
    @Transactional
    public String registerStudent(StudentRegistrationRequest request) {

        // Check whether email already exists
        if (userRepository.findByEmailIgnoreCase(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email is already registered");
        }

        // Check whether Student role exists and is active
        Role studentRole = roleRepository.findById(2)
                .orElseThrow(() ->
                        new RuntimeException("Student role not found"));

        if (studentRole.getStatus() == null ||
                studentRole.getStatus() != 1) {
            throw new RuntimeException("Student role is inactive");
        }

        // Create User object
        User user = new User();

        user.setUserName(
                request.getFirstName() + " " + request.getLastName()
        );

        user.setEmail(request.getEmail());
        user.setRoleId(studentRole.getRoleId());
        user.setStatus(1);
        user.setPasswordHash(
                passwordEncoder.encode(request.getPassword())
        );

        // Admin user ID 1 is used as creator
        user.setCreatedBy(1);

        // Save user first to generate userId
        User savedUser = userRepository.save(user);

        // Create Student object
        Student student = new Student();

        student.setUserId(savedUser.getUserId());
        student.setFirstName(request.getFirstName());
        student.setLastName(request.getLastName());
        student.setDob(request.getDob());
        student.setGender(request.getGender());
        student.setContact(request.getContact());

        student.setHighestQualification(
                request.getHighestQualification()
        );

        student.setPercentage(request.getPercentage());

        student.setAadharNumber(
                request.getAadharNumber() == null ||
                request.getAadharNumber().isBlank()
                        ? null
                        : request.getAadharNumber()
        );

        student.setCreatedBy(1);

        // Save student details
        studentRepository.save(student);

        return "Registration successful";
    }

    // LOGIN VALIDATION
    public LoginResult validateLogin(
            String email,
            String password,
            Integer selectedRoleId) {

        User user = userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new RuntimeException("Invalid email or password"));

        if (user.getStatus() == null || user.getStatus() != 1) {
            throw new RuntimeException("Your account is inactive");
        }

        if (user.getPasswordHash() == null ||
                !passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new RuntimeException("Invalid email or password");
        }

        if (user.getRoleId() == null ||
                !user.getRoleId().equals(selectedRoleId)) {
            throw new RuntimeException("Selected role does not match your account");
        }

        Role role = roleRepository.findById(user.getRoleId())
                .orElseThrow(() ->
                        new RuntimeException("Role not found"));

        if (role.getStatus() == null || role.getStatus() != 1) {
            throw new RuntimeException("This role is inactive");
        }

        String redirectUrl;

        if (user.getRoleId() == 1) {
            redirectUrl = "/dashboard.html";
        } else if (user.getRoleId() == 2) {
            redirectUrl = "/student-dashboard.html";
        } else {
            throw new RuntimeException("Unauthorized role");
        }

        return new LoginResult(
                user.getUserId(),
                user.getUserName(),
                role.getRole(),
                user.getRoleId(),
                redirectUrl
        );
    }

    // GET BASIC USER DETAILS
    public LoginResult getUserBasicDetails(String email) {

        User user = userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Role role = roleRepository.findById(user.getRoleId())
                .orElseThrow(() ->
                        new RuntimeException("Role not found"));

        return new LoginResult(
                user.getUserId(),
                user.getUserName(),
                role.getRole(),
                user.getRoleId(),
                ""
        );
    }

    // LOGIN RESULT
    public static class LoginResult {

        private final Integer userId;
        private final String userName;
        private final String role;
        private final Integer roleId;
        private final String redirectUrl;

        public LoginResult(
                Integer userId,
                String userName,
                String role,
                Integer roleId,
                String redirectUrl) {

            this.userId = userId;
            this.userName = userName;
            this.role = role;
            this.roleId = roleId;
            this.redirectUrl = redirectUrl;
        }

        public Integer getUserId() {
            return userId;
        }

        public String getUserName() {
            return userName;
        }

        public String getRole() {
            return role;
        }

        public Integer getRoleId() {
            return roleId;
        }

        public String getRedirectUrl() {
            return redirectUrl;
        }
    }
}
