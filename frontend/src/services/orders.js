// src/services/orders.js
import { 
  collection, 
  addDoc, 
  serverTimestamp, 
  doc, 
  getDoc, 
  updateDoc, 
  query, 
  where, 
  orderBy, 
  getDocs 
} from 'firebase/firestore';
import { db } from '../firebase/config';

/**
 * Create a new order in Firestore
 */
export const createOrder = async (orderData) => {
  try {
    const {
      userId,
      items,
      shippingAddress,
      contactInfo,
      paymentInfo,
      orderTotal
    } = orderData;

    // Required fields validation
    if (!userId || !items || items.length === 0) {
      throw new Error('Missing required order data: userId or items');
    }

    const order = {
      ...orderData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    const docRef = await addDoc(collection(db, 'orders'), order);
    console.log('Order created successfully with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
};

/**
 * Get orders by user ID (FIXED & CLEAN)
 */
export const getUserOrders = async (userId) => {
  try {
    if (!userId) return [];

    console.log('Fetching orders for userId:', userId);

    const ordersRef = collection(db, 'orders');
    
    // SIRF wahi query jo Security Rules allow karte hain
    // IMPORTANT: Iske liye console mein Index banana compulsory hai
    const ordersQuery = query(
      ordersRef,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    const ordersSnapshot = await getDocs(ordersQuery);
    
    const orders = ordersSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));

    console.log(`Successfully fetched ${orders.length} orders`);
    return orders;
  } catch (error) {
    console.error('Error in getUserOrders:', error.message);
    // Agar console mein index wala link aaye toh uspar click zarur karein
    throw error;
  }
};

/**
 * Get order by ID
 */
export const getOrderById = async (orderId) => {
  try {
    const orderDoc = await getDoc(doc(db, 'orders', orderId));
    if (orderDoc.exists()) {
      return { id: orderDoc.id, ...orderDoc.data() };
    }
    return null;
  } catch (error) {
    console.error('Error fetching order:', error);
    throw error;
  }
};

/**
 * Find order by payment details
 */
export const findOrderByPayment = async ({ paymentId, razorpayOrderId }) => {
  try {
    const ordersRef = collection(db, 'orders');
    let snapshot = null;

    if (paymentId) {
      const q = query(ordersRef, where('paymentInfo.paymentId', '==', paymentId));
      snapshot = await getDocs(q);
      if (!snapshot.empty) {
        const docSnap = snapshot.docs[0];
        return { id: docSnap.id, ...docSnap.data() };
      }
    }

    if (razorpayOrderId) {
      const q2 = query(ordersRef, where('paymentInfo.razorpay_order_id', '==', razorpayOrderId));
      snapshot = await getDocs(q2);
      if (!snapshot.empty) {
        const docSnap = snapshot.docs[0];
        return { id: docSnap.id, ...docSnap.data() };
      }
    }

    return null;
  } catch (error) {
    console.error('Error finding order:', error);
    throw error;
  }
};

/**
 * Update order status
 */
export const updateOrderStatus = async (orderId, status, additionalData = {}) => {
  try {
    const orderRef = doc(db, 'orders', orderId);
    await updateDoc(orderRef, {
      status,
      updatedAt: serverTimestamp(),
      ...additionalData
    });
  } catch (error) {
    console.error('Error updating order status:', error);
    throw error;
  }
};