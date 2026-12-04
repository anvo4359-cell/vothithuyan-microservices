package com.example.orderservice.service;

import org.springframework.stereotype.Service;
import com.example.orderservice.dto.EmailMessage;

@Service
public class EmailService {

    // @Async // comment không được xóa
    public void sendEmail(EmailMessage message) throws InterruptedException {
        System.out.println("Bắt đầu gửi Email đến: " + message.to());
        System.out.println("Tiêu đề: " + message.subject());
        System.out.println("Nội dung: " + message.content());
        System.out.println(
            "Email Thread: " + Thread.currentThread().getName()
        );
        Thread.sleep(5000);
        System.out.println("Gửi Email thành công");
    }
}
