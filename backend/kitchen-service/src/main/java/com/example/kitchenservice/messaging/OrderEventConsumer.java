package com.example.kitchenservice.messaging;

import com.example.kitchenservice.config.RabbitMQConfig;
import com.example.kitchenservice.dto.OrderCreatedEvent;
import com.example.kitchenservice.entity.KitchenTicket;
import com.example.kitchenservice.entity.KitchenTicketItem;
import com.example.kitchenservice.service.KitchenTicketService;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class OrderEventConsumer {

    private final KitchenTicketService kitchenTicketService;

    public OrderEventConsumer(KitchenTicketService kitchenTicketService) {
        this.kitchenTicketService = kitchenTicketService;
    }

    @RabbitListener(queues = RabbitMQConfig.KITCHEN_QUEUE)
    public void handleOrderCreated(OrderCreatedEvent event) {
        System.out.println("KitchenConsumer - Nhận Message đơn hàng mới: " + event);
        System.out.println("Consumer Thread: " + Thread.currentThread().getName());

        // Kiểm tra tính hợp lệ của dữ liệu trước khi thực hiện nghiệp vụ
        if (event == null || event.orderCode() == null || event.orderCode().trim().isEmpty()) {
            System.err.println("KitchenConsumer - LỖI: Mã đơn hàng (orderCode) không hợp lệ!");
            throw new AmqpRejectAndDontRequeueException("orderCode không được để trống");
        }
        if (event.branchId() == null || event.branchId() <= 0) {
            System.err.println("KitchenConsumer - LỖI: Mã chi nhánh (branchId) không hợp lệ!");
            throw new AmqpRejectAndDontRequeueException("branchId phải > 0");
        }
        if (event.items() == null || event.items().isEmpty()) {
            System.err.println("KitchenConsumer - LỖI: Danh sách món trong đơn hàng trống!");
            throw new AmqpRejectAndDontRequeueException("Danh sách món không được trống");
        }

        // Tạo phiếu pha chế (KitchenTicket) mới và lưu vào MySQL
        KitchenTicket ticket = new KitchenTicket();
        ticket.setOrderCode(event.orderCode());
        ticket.setBranchId(event.branchId());
        ticket.setStatus("RECEIVED");
        ticket.setPriority("NORMAL");
        ticket.setStaffName("Chờ Barista nhận");

        for (OrderCreatedEvent.OrderItemEvent itemEvent : event.items()) {
            if (itemEvent.productName() == null || itemEvent.productName().trim().isEmpty()
                    || itemEvent.quantity() == null || itemEvent.quantity() <= 0) {
                System.err.println("KitchenConsumer - LỖI: Món không hợp lệ trong đơn " + event.orderCode());
                throw new AmqpRejectAndDontRequeueException("Tên món hoặc số lượng không hợp lệ");
            }

            KitchenTicketItem ticketItem = new KitchenTicketItem();
            ticketItem.setProductName(itemEvent.productName());
            ticketItem.setSize(itemEvent.size() != null ? itemEvent.size() : "M");
            ticketItem.setSugarLevel(itemEvent.sugarLevel() != null ? itemEvent.sugarLevel() : "100%");
            ticketItem.setIceLevel(itemEvent.iceLevel() != null ? itemEvent.iceLevel() : "100%");
            ticketItem.setToppings(itemEvent.toppings());
            ticketItem.setQuantity(itemEvent.quantity());
            ticketItem.setItemStatus("PENDING");
            ticket.addItem(ticketItem);
        }

        KitchenTicket saved = kitchenTicketService.create(ticket);
        System.out.println("KitchenConsumer - Đã tạo phiếu bếp KDS thành công: "
                + saved.getTicketCode() + " cho đơn " + saved.getOrderCode());
    }
}
