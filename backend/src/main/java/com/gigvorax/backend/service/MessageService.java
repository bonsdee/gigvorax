package com.gigvorax.backend.service;

import com.gigvorax.backend.dto.MessageRequest;
import com.gigvorax.backend.dto.MessageResponse;
import com.gigvorax.backend.entity.Message;
import com.gigvorax.backend.entity.User;
import com.gigvorax.backend.exception.ResourceNotFoundException;
import com.gigvorax.backend.repository.MessageRepository;
import com.gigvorax.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;

    public MessageResponse send(User sender, MessageRequest request) {
        User recipient = userRepository.findById(request.getRecipientId())
            .orElseThrow(() -> new ResourceNotFoundException("Recipient not found"));

        Message message = Message.builder()
            .threadId(threadId(sender.getId(), recipient.getId()))
            .sender(sender)
            .recipient(recipient)
            .body(request.getBody())
            .build();

        return MessageResponse.from(messageRepository.save(message));
    }

    public List<MessageResponse> getThread(Long userAId, Long userBId) {
        return messageRepository.findByThreadIdOrderBySentAtAsc(threadId(userAId, userBId))
            .stream().map(MessageResponse::from).toList();
    }

    public List<MessageResponse> getInbox(Long userId) {
        return messageRepository.findBySenderIdOrRecipientIdOrderBySentAtDesc(userId, userId)
            .stream().map(MessageResponse::from).toList();
    }

    // Deterministic thread id shared by both participants regardless of who
    // sent first — e.g. "3_7".
    private String threadId(Long a, Long b) {
        long lo = Math.min(a, b);
        long hi = Math.max(a, b);
        return lo + "_" + hi;
    }
}
