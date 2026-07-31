import { OrdersPage } from '../pages/orders.pages';
import { OrderFormPage } from '../pages/ordersForm.pages';
import { OrderData } from '../data/order.factory';

export async function createOrderthroughUI(orderFormPage: OrderFormPage, orderData: OrderData) {
    await orderFormPage.fill(orderData);
    await orderFormPage.submit();
}

//TO DO Implement cancelOrderthroughUI and refundOrderthroughUI functions