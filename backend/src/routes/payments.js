import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { firestore, FieldValue } from '../config/firebase.js';

const router = express.Router();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

const ensureRazorpayKeys = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error('Razorpay keys missing. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.');
  }
};

router.post('/order', async (req, res) => {
  try {
    ensureRazorpayKeys();
    const { amount, currency = 'INR', receipt } = req.body;

    if (!amount || Number.isNaN(Number(amount))) {
      return res.status(400).json({ error: 'Valid amount is required' });
    }

    const order = await razorpay.orders.create({
      amount: Math.round(Number(amount) * 100),
      currency,
      receipt: receipt || `rcpt_${Date.now()}`,
      payment_capture: 1
    });

    return res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    return res.status(500).json({ error: 'Failed to create payment order' });
  }
});

const verifySignature = ({ orderId, paymentId, signature }) => {
  const body = `${orderId}|${paymentId}`;
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest('hex');
  return expected === signature;
};

router.post('/verify', async (req, res) => {
  try {
    ensureRazorpayKeys();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderData
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Payment verification data missing' });
    }

    const isValid = verifySignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature
    });

    if (!isValid) {
      return res.status(400).json({ error: 'Invalid payment signature' });
    }

    if (!orderData?.userId || !orderData?.items?.length) {
      return res.status(400).json({ error: 'Order data missing userId or items' });
    }

    const docRef = await firestore.collection('orders').add({
      ...orderData,
      paymentInfo: {
        ...(orderData.paymentInfo || {}),
        paymentId: razorpay_payment_id,
        razorpay_order_id,
        razorpay_signature
      },
      status: orderData.status || 'confirmed',
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });

    // Try to update user document, but don't fail if it doesn't exist
    if (orderData.userId) {
      try {
        const userRef = firestore.collection('users').doc(orderData.userId);
        const userDoc = await userRef.get();
        
        if (userDoc.exists) {
          await userRef.update({
            orders: FieldValue.arrayUnion(docRef.id),
            updatedAt: FieldValue.serverTimestamp()
          });
        } else {
          // User document doesn't exist, create it
          await userRef.set({
            orders: [docRef.id],
            createdAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp()
          });
        }
      } catch (userUpdateError) {
        // Log but don't fail - order is already saved
        console.error('Error updating user document:', userUpdateError);
      }
    }

    return res.json({
      success: true,
      orderId: docRef.id,
      razorpayOrderId: razorpay_order_id
    });
  } catch (error) {
    console.error('Error verifying payment or saving order:', error);
    return res.status(500).json({ 
      error: 'Failed to verify payment or save order',
      details: error.message 
    });
  }
});

export default router;

