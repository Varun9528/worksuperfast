'use client';

import { useState, useEffect } from 'react';
import PaymentConversation from './PaymentConversation';

interface Message {
  _id?: string;
  transactionId: string;
  sender: 'admin' | 'user';
  senderId: string;
  message: string;
  createdAt: string;
  isRead: boolean;
}

interface PaymentChatProps {
  transactionId: string;
  userId: string;
  userType: 'admin' | 'user';
  onNewMessage?: (message: Message) => void;
}

export default function PaymentChat({ transactionId, userId, userType, onNewMessage }: PaymentChatProps) {
  return (
    <PaymentConversation 
      transactionId={transactionId}
      userId={userId}
      userType={userType}
      onNewMessage={onNewMessage}
    />
  );
}
