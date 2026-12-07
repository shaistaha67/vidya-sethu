package controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dto.StudentRegistrationRequest;
import entity.Student;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import repository.RoleRepository;
import repository.StudentRepository;
import service.UserService;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final RoleRepository roleRepository;
    private final StudentRepository studentRepository;
    private final UserService userService;
    private final AuthenticationManager authenticationManager;

    private final HttpSessionSecurityContextRepository securityContextRepository =
            new HttpSessionSecurityContextRepository();

    public AuthController(
            RoleRepository roleRepository,
            StudentRepository studentRepository,
            UserService userService,
            AuthenticationManager authenticationManager) {

        this.roleRepository = roleRepository;
        this.studentRepository = studentRepository;
        this.userService = userService;
        this.authenticationManager = authenticationManager;
    }

    // Fetch active roles
    @GetMapping("/roles/active")
    public List<RoleOption> getActiveRoles() {

        return roleRepository.findByStatusOrderByRoleIdAsc(1)
                .stream()
                .map(role -> new RoleOption(
                        role.getRoleId(),
                        role.getRole()
                ))
                .toList();
    }

    // Student Registration
    @PostMapping("/auth/register")
    public ResponseEntity<?> registerStudent(
            @Valid @RequestBody StudentRegistrationRequest request) {

        try {

            String message = userService.registerStudent(request);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(Map.of(
                            "success", true,
                            "message", message
                    ));

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "success", false,
                            "message", exception.getMessage() == null
                                    ? "Registration failed"
                                    : exception.getMessage()
                    ));
        }
    }

    // Login
    @PostMapping("/auth/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest loginRequest,
            HttpServletRequest request,
            HttpServletResponse response) {

        try {

            UserService.LoginResult result =
                    userService.validateLogin(
                            loginRequest.email(),
                            loginRequest.password(),
                            loginRequest.roleId()
                    );

            Authentication authentication =
                    authenticationManager.authenticate(
                            new UsernamePasswordAuthenticationToken(
                                    loginRequest.email(),
                                    loginRequest.password()
                            )
                    );

            SecurityContext context =
                    SecurityContextHolder.createEmptyContext();

            context.setAuthentication(authentication);
            SecurityContextHolder.setContext(context);

            securityContextRepository.saveContext(
                    context, request, response
            );

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Login successful",
                    "userId", result.getUserId(),
                    "userName", result.getUserName(),
                    "roleName", result.getRole(),
                    "roleId", result.getRoleId(),
                    "redirectUrl", result.getRedirectUrl()
            ));

        } catch (Exception exception) {

            SecurityContextHolder.clearContext();

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "success", false,
                            "message", exception.getMessage() == null
                                    ? "Login failed"
                                    : exception.getMessage()
                    ));
        }
    }

    // Get logged-in user profile
    @GetMapping("/auth/me")
    public ResponseEntity<?> getCurrentUser(Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "success", false,
                            "message", "User is not logged in"
                    ));
        }

        String email = authentication.getName();

        UserService.LoginResult user =
                userService.getUserBasicDetails(email);

        if (user == null) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                            "success", false,
                            "message", "User not found"
                    ));
        }

        if (user.getRoleId() == 1) {

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "userId", user.getUserId(),
                    "userName", user.getUserName(),
                    "roleId", user.getRoleId(),
                    "gender", "",
                    "highestQualification", ""
            ));
        }

        Student student = studentRepository
                .findByUserId(user.getUserId())
                .orElse(null);

        if (student == null) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                            "success", false,
                            "message", "Student profile not found"
                    ));
        }

        return ResponseEntity.ok(Map.of(
                "success", true,
                "userId", user.getUserId(),
                "userName", user.getUserName(),
                "roleId", user.getRoleId(),
                "gender", student.getGender() == null
                        ? "" : student.getGender(),
                "highestQualification",
                        student.getHighestQualification() == null
                                ? "" : student.getHighestQualification()
        ));
    }

    // Logout
    @PostMapping("/auth/logout")
    public ResponseEntity<?> logout(HttpServletRequest request) {

        SecurityContextHolder.clearContext();

        HttpSession session = request.getSession(false);

        if (session != null) {
            session.invalidate();
        }

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Logged out successfully"
        ));
    }

    // Role dropdown response
    public record RoleOption(
            Integer roleId,
            String roleName
    ) {}

    // Login request
    public record LoginRequest(
            String email,
            String password,
            Integer roleId
    ) {}
}