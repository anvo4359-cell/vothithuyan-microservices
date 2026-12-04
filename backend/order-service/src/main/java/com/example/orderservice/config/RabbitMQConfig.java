package com.example.orderservice.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    // Câu C: Email Demo Queue (Default Exchange)
    public static final String QUEUE_NAME = "email.queue";

    // Câu D: Order -> Kitchen KDS (Direct Exchange + Routing Key)
    public static final String ORDER_EXCHANGE = "order.exchange";
    public static final String KITCHEN_QUEUE = "kitchen.order.queue";
    public static final String ORDER_CREATED_ROUTING_KEY = "order.created";

    @Bean
    public Queue emailQueue() {
        return new Queue(QUEUE_NAME, true);
    }

    @Bean
    public DirectExchange orderExchange() {
        return new DirectExchange(ORDER_EXCHANGE);
    }

    @Bean
    public Queue kitchenOrderQueue() {
        return new Queue(KITCHEN_QUEUE, true);
    }

    @Bean
    public Binding kitchenOrderBinding(Queue kitchenOrderQueue, DirectExchange orderExchange) {
        return BindingBuilder
                .bind(kitchenOrderQueue)
                .to(orderExchange)
                .with(ORDER_CREATED_ROUTING_KEY);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }
}
