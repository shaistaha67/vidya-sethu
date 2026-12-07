
package com.vidhyasethu.vidya_sethu;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordHashGenerator {

    public static void main(String[] args) {

        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

        String password = "123456";

        String hashedPassword = encoder.encode(password);

        System.out.println("BCrypt Password Hash:");
        System.out.println(hashedPassword);
    }
}
