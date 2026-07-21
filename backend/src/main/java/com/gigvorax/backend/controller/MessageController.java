package com.gigvorax.backend.controller;

import com.gigvorax.backend.dto.MessageRequest;
import com.gigvorax.backend.dto.MessageResponse;
import com.gigvorax.backend.security.UserPrincipal;
import com.gigvorax.backend.service.MessageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;

    @PostMapping
    public MessageResponse send(@AuthenticationPrincipal UserPrincipal principal, @Valid @RequestBody MessageRequest request) {
        return messageService.send(principal.getUser(), request);
    }

    @GetMapping("/inbox")
    public List<MessageResponse> inbox(@AuthenticationPrincipal UserPrincipal principal) {
        return messageService.getInbox(principal.getUser().getId());
    }

    @GetMapping("/thread/{otherUserId}")
    public List<MessageResponse> thread(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long otherUserId) {
        return messageService.getThread(principal.getUser().getId(), otherUserId);
    }
}
