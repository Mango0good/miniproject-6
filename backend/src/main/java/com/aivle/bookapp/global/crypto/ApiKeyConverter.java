package com.aivle.bookapp.global.crypto;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.encrypt.Encryptors;
import org.springframework.security.crypto.encrypt.TextEncryptor;
import org.springframework.stereotype.Component;

// 회원의 OpenAI API 키를 DB에 넣을 때 암호화, 읽을 때 복호화
@Component
@Converter
public class ApiKeyConverter implements AttributeConverter<String, String> {
    private static final String SALT = "5c0744940b5c369b"; // 비밀이 아니어도 되는 값 (16진수)
    private final TextEncryptor encryptor;

    @SuppressWarnings("deprecation")
    public ApiKeyConverter(@Value("${app.crypto.password}") String password) {
        this.encryptor = Encryptors.delux(password, SALT);
    }

    @Override
    public String convertToDatabaseColumn(String plain) {
        return plain == null ? null : encryptor.encrypt(plain);
    }

    @Override
    public String convertToEntityAttribute(String stored) {
        return stored == null ? null : encryptor.decrypt(stored);
    }
}
