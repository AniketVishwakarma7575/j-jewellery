// Order service for Firestore operations
import { collection, addDoc, serverTimestamp, doc, getDoc, updateDoc, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';

/**
 * Create a new order in Firestore
 * @param {Object} orderData - Order data
 * @returns {Promise<string>} - Order document ID
 */
export const createOrder = async (orderData) => {
  try {
    console.log('Creating order with data:', orderData);
    
    const {
      userId,
      userEmail,
      items,
      shippingAddress,
      contactInfo,
      paymentInfo,
      orderTotal,
      shippingCost,
      taxEstimate,
      deliveryOption,
      status = 'pending'
    } = orderData;

    // Validate required fields
    if (!userId || !items || items.length === 0) {
      throw new Error('Missing required order data: userId or items');
    }

    if (!shippingAddress || !contactInfo || !paymentInfo) {
      throw new Error('Missing required order data: shippingAddress, contactInfo, or paymentInfo');
    }

    const order = {
      userId,
      userEmail: userEmail || '',
      items: items.map(item => ({
        id: item.id || '',
        name: item.name || 'Unknown Product',
        price: Number(item.price) || 0,
        quantity: Number(item.quantity) || 1,
        image: item.image || '',
        category: item.category || 'Jewelry'
      })),
      shippingAddress: {
        street: shippingAddress.street || '',
        apartment: shippingAddress.apartment || '',
        city: shippingAddress.city || '',
        state: shippingAddress.state || '',
        postalCode: shippingAddress.postalCode || '',
        country: shippingAddress.country || 'India'
      },
      contactInfo: {
        firstName: contactInfo.firstName || '',
        lastName: contactInfo.lastName || '',
        email: contactInfo.email || '',
        phone: contactInfo.phone || ''
      },
      paymentInfo: {
        paymentId: paymentInfo.paymentId || '',
        paymentMethod: paymentInfo.paymentMethod || 'razorpay',
        amount: Number(paymentInfo.amount) || 0,
        currency: paymentInfo.currency || 'INR',
        status: paymentInfo.status || 'completed',
        razorpay_order_id: paymentInfo.razorpay_order_id || null,
        razorpay_signature: paymentInfo.razorpay_signature || null
      },
      orderSummary: {
        subtotal: Number(orderTotal) - Number(shippingCost) - Number(taxEstimate),
        shippingCost: Number(shippingCost) || 0,
        taxEstimate: Number(taxEstimate) || 0,
        total: Number(orderTotal) || 0
      },
      deliveryOption: {
        type: deliveryOption?.type || 'standard',
        eta: deliveryOption?.eta || '3-5 business days',
        price: Number(deliveryOption?.price) || 0
      },
      status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    console.log('Order object prepared:', order);
    console.log('Attempting to save to Firestore...');

    const docRef = await addDoc(collection(db, 'orders'), order);
    console.log('Order created successfully with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating order:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      stack: error.stack
    });
    throw error;
  }
};

/**
 * Get order by ID
 * @param {string} orderId - Order document ID
 * @returns {Promise<Object>} - Order data
 */
export const getOrderById = async (orderId) => {
  try {
    const orderDoc = await getDoc(doc(db, 'orders', orderId));
    if (orderDoc.exists()) {
      return {
        id: orderDoc.id,
        ...orderDoc.data()
      };
    }
    return null;
  } catch (error) {
    console.error('Error fetching order:', error);
    throw error;
  }
};

/**
 * Find an order by Razorpay payment id or order id (fallback when doc id is not available)
 * @param {Object} params
 * @param {string} params.paymentId - razorpay_payment_id
 * @param {string} params.razorpayOrderId - razorpay_order_id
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
    console.error('Error finding order by payment:', error);
    throw error;
  }
};

/**
 * Get orders by user ID
 * @param {string} userId - User ID
 * @returns {Promise<Array>} - Array of orders
 */
// In frontend/src/services/orders.js
export const getUserOrders = async (userId) => {
  try {
    console.log('=== DEBUG: Fetching orders ===');
    console.log('Looking for userId:', userId);
    console.log('userId type:', typeof userId);
    console.log('userId length:', userId.length);
    
    // First, try to get ALL orders to see if any exist
    const allOrdersQuery = query(collection(db, 'orders'));
    const allSnapshot = await getDocs(allOrdersQuery);
    
    console.log('Total orders in database:', allSnapshot.docs.length);
    
    if (allSnapshot.docs.length > 0) {
      console.log('=== All orders in database ===');
      allSnapshot.docs.forEach((doc, index) => {
        const data = doc.data();
        console.log(`Order ${index + 1}:`, {
          id: doc.id,
          userId: data.userId,
          userIdType: typeof data.userId,
          userIdLength: data.userId?.length,
          matches: data.userId === userId,
          email: data.userEmail,
          status: data.status
        });
      });
    }
    
    // Now try the specific query
    const ordersQuery = query(
      collection(db, 'orders'),
      where('userId', '==', userId)
    );
    
    const ordersSnapshot = await getDocs(ordersQuery);
    console.log('Orders matching current userId:', ordersSnapshot.docs.length);
    
    const orders = ordersSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));
    
    return orders.sort((a, b) => {
      const aDate = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(0);
      const bDate = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(0);
      return bDate - aDate;
    });
  } catch (error) {
    console.error('Error in getUserOrders:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    throw error;
  }
};

/**
 * Update order status
 * @param {string} orderId - Order document ID
 * @param {string} status - New status
 * @param {Object} additionalData - Additional data to update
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

