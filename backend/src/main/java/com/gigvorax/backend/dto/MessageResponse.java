package com.gigvorax.backend.dto;

import com.gigvorax.backend.entity.Message;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MessageResponse {
    private Long id;
    private String threadId;
    private Long senderId;
    private String senderName;
    private Long recipientId;
    private String body;
    private boolean read;
    private Instant sentAt;

    public static MessageResponse from(Message m) {
        return new MessageResponse(
            m.getId(),
            m.getThreadId(),
            m.getSender().getId(),
            m.getSender().getName(),
            m.getRecipient().getId(),
            m.getBody(),
            m.isRead(),
            m.getSentAt()
        );
    }
}
