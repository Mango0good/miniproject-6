package com.aivle.bookapp.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ApiKeyRequest(
        @NotBlank(message = "API 키를 입력해 주세요.")
        @Size(max = 200, message = "API 키가 너무 길어요.")
        String apiKey) {}
