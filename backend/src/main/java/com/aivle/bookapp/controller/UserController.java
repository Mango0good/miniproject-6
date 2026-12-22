package com.aivle.bookapp.controller;

import com.aivle.bookapp.domain.User;
import com.aivle.bookapp.dto.request.ApiKeyRequest;
import com.aivle.bookapp.dto.response.BookSummaryResponse;
import com.aivle.bookapp.dto.response.UserResponse;
import com.aivle.bookapp.exception.UserErrorCode;
import com.aivle.bookapp.exception.UserException;
import com.aivle.bookapp.global.session.SessionConst;
import com.aivle.bookapp.service.BookLikeService;
import com.aivle.bookapp.service.UserService;
import jakarta.validation.Valid;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.logout.CookieClearingLogoutHandler;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/users/me")
public class UserController {

    private final UserService userService;
    private final BookLikeService bookLikeService;

    @GetMapping()
    public ResponseEntity<UserResponse> getMyInfo(
            @SessionAttribute(name = SessionConst.LOGIN_USER_ID, required = false) Long loginUserId) {
        signInValidate(loginUserId);
        User profile = userService.getMyInfo(loginUserId);
        return ResponseEntity.ok(UserResponse.from(profile));
    }

    @GetMapping("/books")
    public ResponseEntity<List<BookSummaryResponse>> getMyBooks(
            @SessionAttribute(name = SessionConst.LOGIN_USER_ID, required = false) Long loginUserId) {
        signInValidate(loginUserId);
        Map<Long, Long> likeCounts = bookLikeService.countLikesByBook();
        List<BookSummaryResponse> books =  userService.getMyBooks(loginUserId).stream()
                .map(book -> BookSummaryResponse.from(book, likeCounts))
                .toList();
        return ResponseEntity.ok(books);
    }

    @GetMapping("/liked-books")
    public ResponseEntity<List<BookSummaryResponse>> getMyLikedBooks(
            @SessionAttribute(name = SessionConst.LOGIN_USER_ID, required = false) Long loginUserId
    ) {
        signInValidate(loginUserId);
        Map<Long, Long> likeCounts = bookLikeService.countLikesByBook();
        List<BookSummaryResponse> likeBooks =  userService.getMyLikedBooks(loginUserId).stream()
                .map(book -> BookSummaryResponse.from(book, likeCounts))
                .toList();
        return ResponseEntity.ok(likeBooks);
    }

    @GetMapping("/api-key")
    public ResponseEntity<Map<String, String>> getApiKey(
            @SessionAttribute(name = SessionConst.LOGIN_USER_ID, required = false) Long loginUserId) {
        signInValidate(loginUserId);
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(Map.of("apiKey", userService.getApiKey(loginUserId)));
    }

    @PutMapping("/api-key")
    public ResponseEntity<Void> saveApiKey(
            @SessionAttribute(name = SessionConst.LOGIN_USER_ID, required = false) Long loginUserId,
            @Valid @RequestBody ApiKeyRequest request) {
        signInValidate(loginUserId);
        userService.changeApiKey(loginUserId, request.apiKey());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/api-key")
    public ResponseEntity<Void> deleteApiKey(
            @SessionAttribute(name = SessionConst.LOGIN_USER_ID, required = false) Long loginUserId) {
        signInValidate(loginUserId);
        userService.deleteApiKey(loginUserId);
        return ResponseEntity.noContent().build();
    }
      
    @DeleteMapping
    public ResponseEntity<Void> withdraw(
            @SessionAttribute(name = SessionConst.LOGIN_USER_ID, required = false) Long loginUserId,
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication
    ) {
        signInValidate(loginUserId);
        userService.withdraw(loginUserId);

        new SecurityContextLogoutHandler().logout(request, response, authentication);
        new CookieClearingLogoutHandler("JSESSIONID").logout(request, response, authentication);

        return ResponseEntity.noContent().build();
    }

    private void signInValidate(Long loginUserId) {
        if (loginUserId == null) {
            throw new UserException(UserErrorCode.UNAUTHORIZED);
        }
    }
}
