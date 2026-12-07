
package dto;

public class LoginResponse {

    private Integer userId;
    private String userName;
    private String email;
    private String role;
    private String message;

    public LoginResponse() {
    }

    public LoginResponse(Integer userId, String userName,
            String email, String role, String message) {

        this.userId = userId;
        this.userName = userName;
        this.email = email;
        this.role = role;
        this.message = message;
    }

    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
    }

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
